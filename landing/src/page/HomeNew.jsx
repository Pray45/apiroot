import Navbar from '../Home/Navbar';
import Home from '../Home/Home';
import StackStrip from '../Home/StackStrip';
import HowItWorks from '../Home/HowItWorks';
import Testing from '../Home/Testing';
import FAQ from '../Home/FAQ';
import Footer from '../Home/Footer';

const HomeNew = () => {
  return (
    <div className="w-full min-h-screen flex flex-col bg-white text-[#1f1f1f]">
      <Navbar />
      <main className="flex-1">
        <Home />
        <StackStrip />
        <HowItWorks />
        <Testing />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default HomeNew;
