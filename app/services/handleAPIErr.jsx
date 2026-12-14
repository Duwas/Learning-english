export const handleApiError = (error, showToast, opShowToast = true) => {
  if (!opShowToast) return;

  if (error.response) {
    const serverMsg =
      typeof error.response.data === "string"
        ? error.response.data
        : error.response.data?.message;

    switch (error.response.status) {
      case 400:
        showToast("error", "Thất bại", serverMsg || "Vui lòng kiểm tra lại");
        break;
      case 404:
        showToast("error", "Cảnh báo", serverMsg || "Vui lòng kiểm tra lại");
        break;
      case 403:
        showToast(
          "error",
          "Không có quyền",
          serverMsg || "Bạn không được phép thực hiện hành động này"
        );
        break;
      case 500:
        showToast("error", "Lỗi hệ thống", serverMsg || "Vui lòng thử lại sau");
        break;
      default:
        showToast("error", "Lỗi", serverMsg || "Có sự cố xảy ra");
    }
  } else if (error.request) {
    showToast(
      "error",
      "Mất kết nối",
      "Hiện tại hệ thống không khả dụng, vui lòng thử lại sau"
    );
  } else {
    showToast("error", "Lỗi không xác định", error.message);
  }
};