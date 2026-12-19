import HeroSection from '../components/HeroSection';
import TrustedPartners from '../components/TrustedPartners';
import ProductCategories from '../components/ProductCategories';
import FeaturedProducts from '../components/FeaturedProducts';
import ServicesSection from '../components/ServicesSection';
import IndustriesWeServe from '../components/IndustriesWeServe';
import WhyChooseUs from '../components/WhyChooseUs';
import EnquiryForm from '../components/EnquiryForm';

export default function Home() {
  return (
    <div>
      <HeroSection />
      <TrustedPartners />
      <ProductCategories />
      <FeaturedProducts />
      <ServicesSection />
      <IndustriesWeServe />
      <WhyChooseUs />
      <EnquiryForm />
    </div>
  );
}
