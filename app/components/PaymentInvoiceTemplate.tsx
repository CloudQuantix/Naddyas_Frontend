import styles from './PaymentInvoiceTemplate.module.css'

export interface InvoiceLineItem {
  particulars: string
  period?: string
  amount: number
}

export interface PaymentInvoiceProps {
  studentName: string
  course: string
  batch: string
  contact: string
  invoiceNo: string
  invoiceDate: string
  dueDate?: string
  items: InvoiceLineItem[]
  paymentMode: string
  transactionId: string
  paymentDate: string
}

export default function PaymentInvoiceTemplate({
  studentName,
  course,
  batch,
  contact,
  invoiceNo,
  invoiceDate,
  dueDate = '—',
  items,
  paymentMode,
  transactionId,
  paymentDate,
}: PaymentInvoiceProps) {
  const totalAmount = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)

  return (
    <div className={styles.invoicePage}>
      {/* Top Header */}
      <div className={styles.topBar}>
        <div className={styles.brandBlock}>
          <img
            src="/images/swargumphan-logo.png"
            alt="Swargumphan Sangeet Vidyalaya"
            className={styles.logo}
          />
          <div>
            <h1 className={styles.brandName}>Swargumphan Sangeet Vidyalaya</h1>
            <p className={styles.tagline}>Learn • Practice • Perform</p>
          </div>
        </div>
        <div className={styles.contactBlock}>
          <div className={styles.contactMotto}>Music for a Better Tomorrow</div>
          <div>+91 7721833346</div>
          <div>swargumphanvidyalaya@gmail.com</div>
          <div>Satara, Maharashtra</div>
        </div>
      </div>

      {/* Banner */}
      <div className={styles.bannerWrap}>
        <span className={styles.bannerLine} />
        <span className={styles.bannerPill}>PAYMENT INVOICE</span>
        <span className={styles.bannerLine} />
      </div>

      {/* Student & Invoice Details */}
      <div className={styles.infoGrid}>
        <div>
          <span className={styles.sectionPill}>Student Details</span>
          <table className={styles.kvTable}>
            <tbody>
              <tr>
                <td className={styles.kvLabel}>Name</td>
                <td>: {studentName}</td>
              </tr>
              <tr>
                <td className={styles.kvLabel}>Course</td>
                <td>: {course}</td>
              </tr>
              <tr>
                <td className={styles.kvLabel}>Batch</td>
                <td>: {batch}</td>
              </tr>
              <tr>
                <td className={styles.kvLabel}>Contact</td>
                <td>: {contact}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className={styles.invoiceMetaBox}>
          <table className={styles.kvTable}>
            <tbody>
              <tr>
                <td className={styles.kvLabel}>Invoice No.</td>
                <td>: {invoiceNo}</td>
              </tr>
              <tr>
                <td className={styles.kvLabel}>Invoice Date</td>
                <td>: {invoiceDate}</td>
              </tr>
              <tr>
                <td className={styles.kvLabel}>Due Date</td>
                <td>: {dueDate}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Particulars Table */}
      <div className={styles.tableWrap}>
        <table className={styles.itemsTable}>
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Particulars</th>
              <th>Period</th>
              <th>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx}>
                <td>{idx + 1}</td>
                <td>{item.particulars}</td>
                <td>{item.period || '—'}</td>
                <td>{Number(item.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className={styles.totalLabelCell}>
                Total Amount
              </td>
              <td className={styles.totalValueCell}>
                ₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Payment Details */}
      <div className={styles.paymentGrid}>
        <div>
          <span className={styles.sectionPill}>Payment Details</span>
          <table className={styles.kvTable}>
            <tbody>
              <tr>
                <td className={styles.kvLabel}>Payment Mode</td>
                <td>: {paymentMode}</td>
              </tr>
              <tr>
                <td className={styles.kvLabel}>Transaction ID</td>
                <td>: {transactionId}</td>
              </tr>
              <tr>
                <td className={styles.kvLabel}>Payment Date</td>
                <td>: {paymentDate}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className={styles.receivedBox}>
          <p className={styles.receivedTitle}>✓ Payment Received</p>
          <p className={styles.receivedSub}>Thank you for your payment!</p>
        </div>
      </div>

      {/* Terms & Signatory */}
      <div className={styles.bottomGrid}>
        <div>
          <span className={styles.sectionPill}>Terms &amp; Notes</span>
          <ul className={styles.termsList}>
            <li>Fees once paid will not be refunded.</li>
            <li>Please keep this invoice for your records.</li>
            <li>For any queries, contact us at +91 7721833346.</li>
          </ul>
        </div>
        <div className={styles.signatoryBlock}>
          <div className={styles.signLine} />
          <div>
            <strong>Authorized Signatory</strong>
          </div>
          <div>Swargumphan Sangeet Vidyalaya</div>
        </div>
      </div>

      {/* Footer */}
      <div className={styles.footerBar}>
        <span className={styles.thankYou}>Thank You!</span>
        <span>Learning... Keep Growing...</span>
      </div>
    </div>
  )
}

