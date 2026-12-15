import BookingFooter from "./components/BookingFooter";
import BookingHeader from "./components/BookingHeader";
import BottomCtaSection from "./components/BottomCtaSection";
import ComparisonSplitSection from "./components/ComparisonSplitSection";
import HeroSection from "./components/HeroSection";
import InteractiveDemoSection from "./components/InteractiveDemoSection";
import TwoSidesSection from "./components/TwoSidesSection";
import "./index.scss";

export default function SportsBookingLandingPage() {
  return (
    <div className="sports-booking-landing">
      <BookingHeader />
      <main>
        <HeroSection />
        <ComparisonSplitSection />
        <TwoSidesSection />
        <InteractiveDemoSection />
        <BottomCtaSection />
      </main>
      <BookingFooter />
    </div>
  );
}
