import { LockKeyhole, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function LoginPopup({ isOpen, onClose }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleLogin = () => {
    onClose();
    navigate("/login");
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#dfcba9] bg-[#faf7f1] p-8 text-center shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute right-4 top-4 rounded-full p-2 text-[#49372b] transition hover:bg-[#eee4d7]"
        >
          <X size={20} />
        </button>

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#eee4d7] text-[#aa8952]">
          <LockKeyhole size={29} />
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#aa8952]">
          D'Tarang Fine Jewellery
        </p>

        <h2 className="mb-3 font-serif text-3xl text-[#382d25]">
          Please Login First!
        </h2>

        <p className="mb-7 text-sm leading-6 text-[#78685b]">
          Please sign in to your account to continue shopping and enjoy your
          D'Tarang experience.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full border border-[#aa8952] px-6 py-3 text-sm font-medium text-[#49372b] transition hover:bg-[#eee4d7]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleLogin}
            className="w-full rounded-full bg-[#aa8952] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#8f7040]"
          >
            Login Now
          </button>
        </div>

        <p className="mt-5 text-sm text-[#78685b]">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate("/register");
            }}
            className="font-semibold text-[#aa8952] underline underline-offset-4 hover:text-[#8f7040]"
          >
            Create Account
          </button>
        </p>
      </div>
    </div>
  );
}
