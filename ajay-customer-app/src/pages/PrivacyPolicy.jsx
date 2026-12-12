import PolicyLayout, { Section } from './PolicyLayout'

export default function PrivacyPolicy() {
  return (
    <PolicyLayout title="Privacy Policy">
      <Section title="1. Information We Collect">
        <p>We collect information you provide directly, such as your name, mobile number, email address, delivery addresses, and order history when you create an account or place an order.</p>
      </Section>
      <Section title="2. How We Use Your Information">
        <p>We use your information to process orders, arrange deliveries, verify prescriptions, provide customer support, and improve our services. We do not sell your personal data to third parties.</p>
      </Section>
      <Section title="3. Data Storage">
        <p>We store account, order, address and prescription data on our secure servers to provide the service. We do not sell your personal data to third parties.</p>
      </Section>
      <Section title="4. Prescription Data">
        <p>Prescription uploads are handled with care and used solely for medicine verification purposes. Please refer to our Prescription Policy for details.</p>
      </Section>
      <Section title="5. Your Rights">
        <p>You may update or delete your account information at any time from your account dashboard.</p>
      </Section>
      <Section title="6. Contact">
        <p>For privacy-related questions, please reach out via our Contact page.</p>
      </Section>

      <div id="refunds" className="scroll-mt-24">
        <Section title="Return & Refund Policy">
          <p>We aim to deliver genuine, high-quality products. If you receive a damaged, expired, or incorrect product, please contact our support team within 7 days of delivery with photos of the item and packaging.</p>
          <p>Eligible items will be replaced or refunded as per applicable regulations. Medicines once dispensed cannot be returned unless they are damaged or expired. Delivery charges are non-refundable unless the error is on our part.</p>
        </Section>
      </div>
    </PolicyLayout>
  )
}
