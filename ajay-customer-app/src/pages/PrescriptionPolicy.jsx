import PolicyLayout, { Section } from './PolicyLayout'

export default function PrescriptionPolicy() {
  return (
    <PolicyLayout title="Prescription Policy">
      <Section title="1. Prescription-Only Medicines">
        <p>Certain medicines are classified as prescription-only. These cannot be dispensed without a valid prescription from a registered medical practitioner.</p>
      </Section>
      <Section title="2. Upload Requirements">
        <p>When your cart contains prescription medicines, you must upload a clear photo or PDF of the original prescription during checkout. Blurry, cropped, or illegible uploads may be rejected.</p>
      </Section>
      <Section title="3. Verification Process">
        <p>All uploaded prescriptions are manually reviewed by our licensed pharmacy team. Orders containing Rx medicines remain in "Prescription Verification Required" status and will not be dispatched until approved.</p>
      </Section>
      <Section title="4. Validity">
        <p>Prescriptions must be recent (generally within the validity period specified by the prescribing doctor) and must clearly show the patient's name, medicines prescribed, dosage, and the doctor's signature and registration number.</p>
      </Section>
      <Section title="5. No Medical Advice">
        <p>Ajay Drug Shop does not provide medical advice, diagnosis, or treatment recommendations. Always consult a qualified healthcare professional for medical decisions.</p>
      </Section>
      <Section title="6. Data Privacy">
        <p>Your prescription data is stored securely and used solely for order verification. It is never shared with third parties for marketing purposes.</p>
      </Section>
    </PolicyLayout>
  )
}
