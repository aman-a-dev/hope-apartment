

export const PAYMENTNUMBER = "0910279260"
export const PAYMENTNAME = ["Amanuel Tesfaye Hailemariam"] as const

export const PAYMENT_GUIDE_HTML = `
<ol>
  <li>
    <strong>Enter the correct amount:</strong>
    Pay the package total shown. You can pay more if you'd like to add a tip, but the payment must never be less than the order total.
  </li>
  <li>
    <strong>Send your payment:</strong>
    Transfer the amount to <strong>${PAYMENTNUMBER}</strong>.
    Before confirming, make sure the receiver's name is
    <strong>${PAYMENTNAME.join(" or ")}</strong>.
  </li>
  <li>
    <strong>Choose a payment method:</strong>
    We accept Telebirr, COOPay Ebirr, and Kaafi Ebirr.
  </li>
  <li>
    <strong>Submit your receipt:</strong>
    After completing the payment, copy and paste the payment confirmation message or receipt URL into the receipt field.
  </li>
</ol>

<p><strong>Supported Receipt Links</strong></p>
<ul>
  <li>
    <strong>Telebirr:</strong>
    <i>https://transactioninfo.ethiotelecom.et/receipt/&lt;receipt-text&gt;</i>
  </li>
</ul>

<p>
  <strong>Important:</strong> Double-check the payment amount and receiver name before sending. Your order will be processed after your payment is verified.
</p>
`;
