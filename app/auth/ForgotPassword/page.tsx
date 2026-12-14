"use client";
import React, { useState, FormEvent, useContext } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import authApi from "@/app/services/api/authAPI";
import { isValidEmail } from "@/app/services/ultis/validator";
import { useApi } from "@/app/hooks/useApi";
import { useToast } from "@/app/hooks/useToast";
import { LoadingContext } from "@/app/context/LoadingContext";
import MainHeader from "@/app/components/layout/Header";
import MainFooter from "@/app/components/layout/Footer";
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const router = useRouter();
  const { showToast } = useToast();
  const { loading } = useContext(LoadingContext);
  const { callApi } = useApi(showToast);

  const [email, setEmail] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      return showToast("error", "Lỗi", "Vui lòng nhập email hợp lệ");
    }

    localStorage.removeItem("otpExpire");

    try {
      await callApi(
        () => authApi.forgot_password({ email: trimmedEmail }),
        false,
        true
      );
      localStorage.setItem("resetEmail", trimmedEmail);
      localStorage.setItem("otpExpire", (Date.now() + 60000).toString());
      showToast(
        "success",
        "Thành công",
        "OTP đã gửi. Vui lòng kiểm tra email."
      );
      router.push(`/auth/ResetPass?email=${encodeURIComponent(trimmedEmail)}`);
    } catch (err: any) {
      const msg =
        typeof err?.response?.data === "string"
          ? err.response.data
          : err?.response?.data?.message;
      showToast("error", "Lỗi", msg || "Không thể gửi OTP");
    }
  };

  return (
    <>
      <MainHeader />
      <div className="forgot-password-container container-fluid vh-100 p-0">
        <div className="row h-100 g-0">
          <div className="col-lg-7 d-none d-lg-flex justify-content-center align-items-center forgot-password-image-col">
            <img
              src="/img/image.png"
              alt="Forgot Password"
              className="forgot-password-image"
            />
          </div>

          <div className="col-lg-5 d-flex justify-content-center align-items-center bg-white">
            <div className="forgot-password-form-container">
              <h2 className="forgot-password-title">Quên mật khẩu?</h2>
              <p className="forgot-password-subtitle">
                Nhập email đã đăng ký để nhận mã OTP đặt lại mật khẩu.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="form-group mb-4">
                  <input
                    type="email"
                    className="form-control-custom"
                    placeholder="Nhập email tại đây"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-danger w-100"
                  disabled={loading}
                >
                  Gửi mã OTP
                </button>
              </form>

              <div className="mt-3 text-center">
                <Link href="/auth/login" className="back-to-login-link">
                  Quay lại đăng nhập
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <MainFooter />
    </>
  );
}
