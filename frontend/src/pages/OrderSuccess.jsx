import { Link, useLocation } from "react-router-dom";
import { CheckCircle } from "lucide-react";

export default function OrderSuccess() {
  const location = useLocation();

  const order = location.state?.order;

  return (
    <section className="container min-h-[70vh] flex items-center justify-center py-16">
      <div className="max-w-lg w-full text-center border border-[#e9dfd0] p-10 bg-white shadow-sm">
        <CheckCircle size={65} className="mx-auto text-[#aa8952] mb-6" />

        <p className="uppercase text-xs tracking-[0.25em] text-[#aa8952]">
          Thank You
        </p>

        <h1 className="font-serif text-3xl text-[#49372b] mt-3">
          Your Order Has Been Placed!
        </h1>

        <p className="text-gray-500 text-sm mt-4 leading-7">
          Thank you for choosing D'Tarang. Your order has been received
          successfully.
        </p>

        {order?.orderNumber && (
          <div className="bg-[#f8f5ef] p-4 mt-7">
            <p className="text-xs text-gray-500">Your Order Number</p>

            <p className="font-semibold text-[#49372b] mt-1">
              {order.orderNumber}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3 mt-8">
          <Link
            to="/my-orders"
            className="bg-[#49372b] text-white py-3 uppercase tracking-widest text-sm hover:bg-[#aa8952]"
          >
            View My Orders
          </Link>

          <Link
            to="/collections"
            className="border border-[#49372b] text-[#49372b] py-3 uppercase tracking-widest text-sm"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  );
}
