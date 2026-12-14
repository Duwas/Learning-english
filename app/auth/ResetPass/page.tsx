"use client";

import React, { Suspense, useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import MainHeader from "@/app/components/layout/Header";
import MainFooter from "@/app/components/layout/Footer";
import { useToast } from "@/app/hooks/useToast";
import { useApi } from "@/app/hooks/useApi";
import authApi from "@/app/services/api/authAPI";
import { isValidPassword } from "@/app/services/ultis/validator";
import { LoadingContext } from "@/app/context/LoadingContext";
import "../ForgotPassword/ForgotPassword.css";

function ResetPassContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { callApi } = useApi(showToast);
  const { loading } = useContext(LoadingContext);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);

  const [errors, setErrors] = useState({
    email: false,
    otp: false,
    password: false,
    confirmPassword: false,
  });

  useEffect(() => {
    const queryEmail = searchParams.get("email");
    const savedEmail = queryEmail || localStorage.getItem("resetEmail") || "";
    if (savedEmail) {
      setEmail(savedEmail);
      localStorage.setItem("resetEmail", savedEmail);
    } else {
      showToast("error", "Lỗi", "Email không tồn tại, vui lòng nhập lại");
    }

    const expire = localStorage.getItem("otpExpire");
    if (expire) {
      const remain = Math.floor((parseInt(expire, 10) - Date.now()) / 1000);
      if (remain > 0) setTimeLeft(remain);
      else localStorage.removeItem("otpExpire");
    }
  }, [searchParams]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 0) localStorage.removeItem("otpExpire");
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const validate = () => {
    const e = {
      email: !email.trim(),
      otp: otp.trim().length !== 6,
      password: !isValidPassword(newPassword),
      confirmPassword: newPassword !== confirmPassword,
    };
    setErrors(e);
    return !Object.values(e).some(Boolean);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await callApi(
        () =>
          authApi.reset_password({
            email: email.trim(),
            otp: otp.trim(),
            newPassword,
          }),
        false,
        true
      );
      showToast("success", "Thành công", "Đổi mật khẩu thành công!");
      localStorage.removeItem("resetEmail");
      localStorage.removeItem("otpExpire");
      router.push("/auth/login");
    } catch (err: any) {
      const msg =
        typeof err?.response?.data === "string"
          ? err.response.data
          : err?.response?.data?.message;
      showToast("error", "Thất bại", msg || "Đổi mật khẩu thất bại!");
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      return showToast("error", "Lỗi", "Vui lòng nhập email");
    }
    try {
      await callApi(
        () => authApi.resend_otp({ email: email.trim() }),
        false,
        true
      );
      const expire = Date.now() + 60000;
      localStorage.setItem("otpExpire", expire.toString());
      setTimeLeft(60);
      showToast("success", "Thành công", "Gửi lại mã OTP thành công!");
    } catch (err: any) {
      const msg =
        typeof err?.response?.data === "string"
          ? err.response.data
          : err?.response?.data?.message;
      showToast("error", "Thất bại", msg || "Không thể gửi lại mã OTP!");
    }
  };

  return (
    <>
      <MainHeader />
      <div className="forgot-password-container container-fluid min-vh-100 p-0" style={{ overflowY: "auto" }}>
        <div className="row h-100 g-0">
          <div className="col-lg-7 d-none d-lg-flex justify-content-center align-items-center forgot-password-image-col">
            <img
              src="/img/image.png"
              alt="Reset Password"
              className="forgot-password-image"
            />
          </div>

          <div className="col-lg-5 d-flex justify-content-center align-items-center bg-white">
            <div className="forgot-password-form-container">
              <h2 className="forgot-password-title">Đặt lại mật khẩu</h2>
              <p className="forgot-password-subtitle">
                Nhập mã OTP đã gửi về email và mật khẩu mới.
              </p>

              <form onSubmit={handleReset}>
                <div className="mb-3">
                  <label className="form-label-custom">Email</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? "is-invalid" : ""}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập email"
                    disabled={loading}
                  />
                  {errors.email && (
                    <div className="invalid-feedback">Vui lòng nhập email</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label-custom">Mã OTP</label>
                  <input
                    className={`form-control ${errors.otp ? "is-invalid" : ""}`}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    maxLength={6}
                    placeholder="Nhập OTP (6 chữ số)"
                    disabled={loading}
                  />
                  {errors.otp && (
                    <div className="invalid-feedback">OTP phải gồm 6 chữ số</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label-custom">Mật khẩu mới</label>
                  <input
                    type="password"
                    className={`form-control ${errors.password ? "is-invalid" : ""}`}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mật khẩu mới (>= 8 ký tự)"
                    disabled={loading}
                  />
                  {errors.password && (
                    <div className="invalid-feedback">
                      Mật khẩu phải tối thiểu 8 ký tự.
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label-custom">Xác nhận mật khẩu</label>
                  <input
                    type="password"
                    className={`form-control ${
                      errors.confirmPassword ? "is-invalid" : ""
                    }`}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    disabled={loading}
                  />
                  {errors.confirmPassword && (
                    <div className="invalid-feedback">Mật khẩu không khớp</div>
                  )}
                </div>

                <div className="mb-3">
                  {timeLeft > 0 ? (
                    <span className="text-muted">Gửi lại OTP sau: {timeLeft}s</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-link p-0"
                      onClick={handleResend}
                      disabled={loading}
                    >
                      Gửi lại OTP
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-danger w-100"
                  disabled={loading}
                >
                  Đặt lại mật khẩu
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

export default function ResetPass() {
  return (
    <Suspense fallback={null}>
      <ResetPassContent />
    </Suspense>
  );
}
