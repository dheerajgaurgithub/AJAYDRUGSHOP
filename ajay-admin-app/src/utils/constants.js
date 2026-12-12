export const orderStages = [
  { id: 'pending', label: 'Pending' },
  { id: 'prescription_required', label: 'Prescription Verification Required' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'processing', label: 'Processing' },
  { id: 'ready_for_dispatch', label: 'Ready for Dispatch' },
  { id: 'out_for_delivery', label: 'Out for Delivery' },
  { id: 'delivered', label: 'Delivered' },
]

export const paymentMethods = ['cash', 'upi', 'cod']
export const orderStatuses = [...orderStages.map((stage) => stage.id), 'cancelled']
export const prescriptionStatuses = ['pending_review', 'under_review', 'verified', 'rejected', 'more_info_required']
export const returnStatuses = ['requested', 'under_review', 'approved', 'rejected', 'completed']
export const staffRoles = ['owner', 'pharmacist', 'sales', 'inventory']

export const chartColors = ['#234e4b', '#ec6745', '#4d927a', '#e5a34a', '#c7a994', '#d8c6bc', '#f08a68', '#3f7f6b']
