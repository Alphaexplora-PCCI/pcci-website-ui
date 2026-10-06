import { CTAButton } from './CTAButton';

export const NotFound = () => (
  <section className="grid min-h-[80vh] place-items-center bg-navy-900 px-5 pt-24 text-white">
    <div className="max-w-lg text-center">
      <p className="eyebrow text-gold-400">Error 404</p>
      <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Page not found</h1>
      <p className="mt-4 text-white/70">The page you’re looking for doesn’t exist or has moved.</p>
      <div className="mt-8 flex justify-center gap-3">
        <CTAButton to="/" tone="gold">Back to home</CTAButton>
        <CTAButton to="/events" tone="outline-light">See events</CTAButton>
      </div>
    </div>
  </section>
);
