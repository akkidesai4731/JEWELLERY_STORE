export default function Offers() {
  return (
    <section className="offer-banner container" id="offers">
      <img
        src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1800&q=85"
        alt="Gold jewellery offer"
        loading="lazy"
      />

      <div className="offer-content">
        <p className="eyebrow">A LITTLE SOMETHING SPECIAL</p>

        <h2>Flat 10% OFF</h2>

        <p>on selected jewellery collections</p>

        <span className="coupon">USE CODE: ELEGANCE10</span>
      </div>
    </section>
  );
}
