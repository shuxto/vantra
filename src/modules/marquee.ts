interface Testimonial {
  name: string;
  handle: string;
  text: string;
  date: string;
}

const TESTIMONIALS_A: Testimonial[] = [
  { name: 'Cormac Wells',  handle: 'Business Owner, NY',    text: "I don't have time to trade myself, so Vantra was the perfect solution. The monthly returns are consistent and tracking my portfolio growth on the dashboard is incredibly easy.", date: 'April 12, 2026' },
  { name: 'Sophie Moret',  handle: 'Software Engineer, Paris', text: 'The transparency is what won me over. I can see exactly which assets Vantra\'s experts are trading and my account manager is always available to walk me through the monthly results.', date: 'June 28, 2026' },
  { name: 'Carla Kahn',    handle: 'Retired Accountant, Munich', text: 'Having my funds in a segregated, insured account gives me peace of mind. Vantra has consistently delivered on their monthly return targets without any of the stress of manual trading.', date: 'July 02, 2026' },
  { name: 'Ilya Sorokin',  handle: 'Tech Founder, Dubai',   text: 'I started with the Starter plan and upgraded to Elite within three months. The ability to withdraw my profits at any time with zero lock-in is a game changer for my liquidity.', date: 'March 05, 2026' },
];

const TESTIMONIALS_B: Testimonial[] = [
  { name: 'Gunner Vlado',  handle: 'Consultant, London',     text: "Vantra's managed trading service has completely changed how I think about passive wealth generation. My portfolio is diversified across gold, crypto, and stocks automatically.", date: 'June 19, 2026' },
  { name: 'Riga Kelli',    handle: 'Real Estate Agent, Rome', text: "I was skeptical about the 4.8% to 12% monthly returns, but after six months, the results speak for themselves. The withdrawals are incredibly fast, usually arriving within 24 hours.", date: 'May 16, 2026' },
  { name: 'Tomas Brun',    handle: 'E-commerce Owner, Oslo', text: 'Vantra handles the complexity of trading so I can focus on my business. The risk controls and professional trade execution protect my capital beautifully during volatile market phases.', date: 'February 09, 2026' },
  { name: 'Hana Volk',     handle: 'Independent Investor, Prague', text: "I was worried 'managed service' meant high fees and lock-ups, but Vantra is refreshingly clean and honest. The dashboard UI is the most polished tool I've used all year.", date: 'May 27, 2026' },
];

function initials(name: string): string {
  return name.split(' ').map(s => s[0]).join('').slice(0, 2);
}

function buildCard(t: Testimonial): string {
  return `<div class="testimonial">
    <div class="who">
      <div class="av">${initials(t.name)}</div>
      <div><b>${t.name}</b><span>${t.handle}</span></div>
    </div>
    <div class="stars">★★★★★</div>
    <p>${t.text}</p>
    <div class="date">${t.date}</div>
  </div>`;
}

function renderMarquee(id: string, items: Testimonial[]): void {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = [...items, ...items].map(buildCard).join('');
}

export function initMarquees(): void {
  renderMarquee('marqueeA', TESTIMONIALS_A);
  renderMarquee('marqueeB', TESTIMONIALS_B);
}
