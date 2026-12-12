import PolicyLayout, { Section } from './PolicyLayout'

export default function Terms() {
  return (
    <PolicyLayout title="Terms & Conditions">
      <Section title="1. Acceptance of Terms">
        <p>By accessing or using Ajay Drug Shop, you agree to be bound by these terms and conditions. If you do not agree, please do not use the platform.</p>
      </Section>
      <Section title="2. Service Notice">
        <p>Orders, payments and prescriptions are processed through our secure platform. Payment is collected as per the selected method and order status.</p>
      </Section>
      <Section title="3. Product Information">
        <p>We strive to keep product information accurate, but images and descriptions are for reference only. Always read labels and consult a healthcare professional before use.</p>
      </Section>
      <Section title="4. Prescription Medicines">
        <p>Prescription-only medicines can only be ordered with a valid prescription, which will be verified before dispatch. Orders may be cancelled if the prescription is invalid or illegible.</p>
      </Section>
      <Section title="5. Prohibited Use">
        <p>You agree not to misuse the platform, attempt unauthorized access, or use the service for any unlawful purpose.</p>
      </Section>
      <Section title="6. Limitation of Liability">
        <p>Ajay Drug Shop shall not be liable for any indirect or consequential damages arising from the use of this platform.</p>
      </Section>
    </PolicyLayout>
  )
}
