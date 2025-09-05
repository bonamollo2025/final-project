"""
EHS (Electronic Health System) service for healthcare integration
"""

import asyncio
import logging
from typing import Dict, Optional, Any
from sqlalchemy.orm import Session
import httpx
from datetime import datetime

from app.models.document import Document
from app.models.ehs import EHSTransaction
from app.core.config import settings

logger = logging.getLogger(__name__)

class EHSService:
    """Service for EHS integration operations"""
    
    def __init__(self, db: Session):
        self.db = db
        self.base_url = getattr(settings, 'EHS_API_URL', 'https://api.ehs.example.com')
        self.api_key = getattr(settings, 'EHS_API_KEY', 'demo-key')
        self.timeout = settings.EHS_API_TIMEOUT
        self.retry_attempts = settings.EHS_RETRY_ATTEMPTS
    
    async def insert_document_to_ehs(
        self,
        document_id: int,
        patient_id: Optional[str] = None,
        content_type: str = "medical_document"
    ) -> Dict[str, Any]:
        """Insert processed document content into EHS system"""
        try:
            logger.info(f"Starting EHS insertion for document {document_id}")
            
            # Get document from database
            document = self.db.query(Document).filter(Document.id == document_id).first()
            if not document:
                raise ValueError(f"Document {document_id} not found")
            
            if not document.extracted_text:
                raise ValueError(f"No extracted text available for document {document_id}")
            
            # Create EHS transaction record
            ehs_transaction = EHSTransaction(
                document_id=document_id,
                patient_id=patient_id or document.ehs_patient_id,
                transaction_type="document_insertion",
                status="pending",
                content_type=content_type
            )
            self.db.add(ehs_transaction)
            self.db.commit()
            
            # Prepare EHS payload
            ehs_payload = {
                "patient_id": patient_id or document.ehs_patient_id,
                "document_id": str(document_id),
                "content_type": content_type,
                "extracted_text": document.extracted_text,
                "metadata": {
                    "original_filename": document.original_filename,
                    "file_type": document.file_type,
                    "file_size": document.file_size,
                    "confidence_score": document.confidence_score,
                    "processing_date": datetime.utcnow().isoformat(),
                    "ocr_engine": document.ocr_engine_used
                }
            }
            
            # Send to EHS system
            result = await self._send_to_ehs(ehs_payload, ehs_transaction.id)
            
            # Update transaction status
            ehs_transaction.status = "completed" if result["success"] else "failed"
            ehs_transaction.response_data = result
            ehs_transaction.completed_at = datetime.utcnow()
            
            # Update document EHS status
            document.ehs_status = "sent" if result["success"] else "failed"
            document.ehs_sent_at = datetime.utcnow().isoformat()
            document.ehs_confirmation = result
            
            self.db.commit()
            
            logger.info(f"EHS insertion completed for document {document_id}")
            return result
            
        except Exception as e:
            logger.error(f"Error inserting document {document_id} to EHS: {str(e)}")
            
            # Update transaction status to failed
            if 'ehs_transaction' in locals():
                ehs_transaction.status = "failed"
                ehs_transaction.error_message = str(e)
                ehs_transaction.completed_at = datetime.utcnow()
                self.db.commit()
            
            raise
    
    async def _send_to_ehs(self, payload: Dict[str, Any], transaction_id: int) -> Dict[str, Any]:
        """Send data to EHS system with retry logic"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "X-Transaction-ID": str(transaction_id)
        }
        
        for attempt in range(self.retry_attempts):
            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.post(
                        f"{self.base_url}/api/v1/documents",
                        json=payload,
                        headers=headers
                    )
                    
                    if response.status_code == 200:
                        return {
                            "success": True,
                            "ehs_document_id": response.json().get("document_id"),
                            "status": "inserted",
                            "response": response.json(),
                            "attempt": attempt + 1
                        }
                    elif response.status_code == 401:
                        # Authentication error - don't retry
                        return {
                            "success": False,
                            "error": "Authentication failed",
                            "status_code": response.status_code,
                            "attempt": attempt + 1
                        }
                    else:
                        # Other errors - retry
                        if attempt < self.retry_attempts - 1:
                            await asyncio.sleep(2 ** attempt)  # Exponential backoff
                            continue
                        else:
                            return {
                                "success": False,
                                "error": f"HTTP {response.status_code}: {response.text}",
                                "status_code": response.status_code,
                                "attempt": attempt + 1
                            }
                            
            except httpx.TimeoutException:
                if attempt < self.retry_attempts - 1:
                    await asyncio.sleep(2 ** attempt)
                    continue
                else:
                    return {
                        "success": False,
                        "error": "Request timeout",
                        "attempt": attempt + 1
                    }
            except Exception as e:
                if attempt < self.retry_attempts - 1:
                    await asyncio.sleep(2 ** attempt)
                    continue
                else:
                    return {
                        "success": False,
                        "error": str(e),
                        "attempt": attempt + 1
                    }
        
        return {
            "success": False,
            "error": "Max retry attempts exceeded",
            "attempt": self.retry_attempts
        }
    
    async def get_ehs_status(self, document_id: int) -> Dict[str, Any]:
        """Get EHS integration status for a document"""
        try:
            document = self.db.query(Document).filter(Document.id == document_id).first()
            if not document:
                raise ValueError(f"Document {document_id} not found")
            
            # Get latest EHS transaction
            ehs_transaction = self.db.query(EHSTransaction).filter(
                EHSTransaction.document_id == document_id
            ).order_by(EHSTransaction.created_at.desc()).first()
            
            return {
                "document_id": document_id,
                "ehs_status": document.ehs_status,
                "ehs_patient_id": document.ehs_patient_id,
                "ehs_sent_at": document.ehs_sent_at,
                "ehs_confirmation": document.ehs_confirmation,
                "latest_transaction": {
                    "id": ehs_transaction.id if ehs_transaction else None,
                    "status": ehs_transaction.status if ehs_transaction else None,
                    "transaction_type": ehs_transaction.transaction_type if ehs_transaction else None,
                    "created_at": ehs_transaction.created_at if ehs_transaction else None,
                    "completed_at": ehs_transaction.completed_at if ehs_transaction else None,
                    "error_message": ehs_transaction.error_message if ehs_transaction else None
                } if ehs_transaction else None
            }
            
        except Exception as e:
            logger.error(f"Error getting EHS status for document {document_id}: {str(e)}")
            raise
    
    async def simulate_ehs_insertion(self, document_id: int) -> Dict[str, Any]:
        """Simulate EHS insertion for demo purposes"""
        try:
            logger.info(f"Simulating EHS insertion for document {document_id}")
            
            # Simulate processing time
            await asyncio.sleep(2)
            
            # Simulate success response
            result = {
                "success": True,
                "ehs_document_id": f"EHS_{document_id}_{int(datetime.utcnow().timestamp())}",
                "status": "inserted",
                "response": {
                    "message": "Document successfully inserted into EHS system",
                    "patient_id": f"PAT_{document_id:06d}",
                    "document_type": "medical_document",
                    "insertion_date": datetime.utcnow().isoformat()
                },
                "attempt": 1
            }
            
            # Update document EHS status
            document = self.db.query(Document).filter(Document.id == document_id).first()
            if document:
                document.ehs_status = "sent"
                document.ehs_sent_at = datetime.utcnow().isoformat()
                document.ehs_confirmation = result
                self.db.commit()
            
            logger.info(f"EHS simulation completed for document {document_id}")
            return result
            
        except Exception as e:
            logger.error(f"Error simulating EHS insertion for document {document_id}: {str(e)}")
            raise
