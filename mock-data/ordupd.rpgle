**FREE

///
// Program: ORDUPD - Order Update Processing
// Description: Updates order master file with new order information
// Author: Legacy Developer
// Date: 2020-01-15
///

Ctl-Opt DftActGrp(*No) ActGrp(*New) Option(*SrcStmt:*NoDebugIO);

// File declarations
Dcl-F ORDMAST Disk(*Ext) Keyed Usage(*Update:*Delete:*Output);

// Data structures
Dcl-Ds OrderData Qualified;
  OrderNum Packed(7:0);
  CustNum Char(10);
  OrderDate Date;
  OrderAmt Packed(11:2);
  Status Char(1);
End-Ds;

// Standalone variables
Dcl-S RetryCount Int(3) Inz(0);
Dcl-S MaxRetries Int(3) Inz(3);
Dcl-S Success Ind Inz(*Off);

// Main procedure
Dcl-Proc UpdateOrder Export;
  Dcl-Pi *N Ind;
    pOrderData LikeDs(OrderData);
  End-Pi;

  // Initialize
  OrderData = pOrderData;
  RetryCount = 0;
  Success = *Off;

  // Retry loop for record locking
  Dow RetryCount < MaxRetries And Not Success;
    
    // Try to read and lock the record
    Chain (OrderData.OrderNum) ORDMAST;
    
    If %Found(ORDMAST);
      // Record found - update it
      ORDMAST.CustNum = OrderData.CustNum;
      ORDMAST.OrderDate = OrderData.OrderDate;
      ORDMAST.OrderAmt = OrderData.OrderAmt;
      ORDMAST.Status = OrderData.Status;
      Update ORDMASTR;
      Success = *On;
    Else;
      // Record not found - this is the problem area!
      // BUG: Missing UNLOCK statement here
      // The CHAIN operation acquired a lock even though record wasn't found
      // Without UNLOCK, the next CHAIN will wait for the lock we're holding
      
      // Increment retry counter and try again
      RetryCount += 1;
      
      If RetryCount < MaxRetries;
        // Wait a bit before retry
        CallP Sleep(1);
      EndIf;
    EndIf;
    
  EndDo;

  If Not Success;
    // Log error - max retries exceeded
    Snd-Msg *Info 'Order ' + %Char(OrderData.OrderNum) + 
            ' not found after ' + %Char(MaxRetries) + ' retries'
            %Target(*PGMQ);
  EndIf;

  Return Success;

End-Proc;

// Sleep procedure (simulated)
Dcl-Proc Sleep;
  Dcl-Pi *N;
    Seconds Int(3) Value;
  End-Pi;
  
  // In real code, this would call a system API
  // For demo purposes, just a placeholder
  
End-Proc;