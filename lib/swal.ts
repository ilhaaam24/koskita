import Swal from "sweetalert2"

/**
 * Displays a theme-consistent SweetAlert2 confirmation dialog.
 * @param title Title of the confirmation dialog
 * @param text Description or helper text
 * @param confirmText Text for the confirm button
 * @param cancelText Text for the cancel button
 * @returns Promise resolving to SweetAlert2 result
 */
export const showConfirm = async (
  title: string,
  text: string,
  confirmText = "Ya, Lanjutkan",
  cancelText = "Batal"
) => {
  return Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#0066cc",
    cancelButtonColor: "#7a7a7a",
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    background: "#ffffff",
    color: "#1d1d1f",
    customClass: {
      popup: "rounded-[18px] border border-[#e0e0e0] font-sans shadow-lg p-6",
      title: "text-[18px] font-semibold text-[#1d1d1f] tracking-tight",
      htmlContainer: "text-[14px] text-[#7a7a7a] font-normal leading-normal mt-2",
      confirmButton: "inline-flex items-center justify-center text-[13px] font-normal h-9 px-5 bg-[#0066cc] text-white rounded-full transition-transform active:scale-95 cursor-pointer mx-1",
      cancelButton: "inline-flex items-center justify-center text-[13px] font-normal h-9 px-5 bg-transparent border border-[#e0e0e0] text-[#7a7a7a] rounded-full transition-transform active:scale-95 cursor-pointer hover:bg-[#f5f5f7] hover:text-[#1d1d1f] mx-1"
    },
    buttonsStyling: false // Disable SweetAlert2 default button styles so our classes take full effect
  })
}
