import { useEffect, useState } from "react";
import "@/App.css";
import { Toaster } from "@/components/ui/sonner";

import TopBar from "@/components/site/TopBar";
import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import Stats from "@/components/site/Stats";
import About from "@/components/site/About";
import Departments from "@/components/site/Departments";
import Doctors from "@/components/site/Doctors";
import Facilities from "@/components/site/Facilities";
import Emergency from "@/components/site/Emergency";
import HealthPackages from "@/components/site/HealthPackages";
import PatientJourney from "@/components/site/PatientJourney";
import Testimonials from "@/components/site/Testimonials";
import Gallery from "@/components/site/Gallery";
import Insurance from "@/components/site/Insurance";
import Blog from "@/components/site/Blog";
import FAQ from "@/components/site/FAQ";
import Contact from "@/components/site/Contact";
import Footer from "@/components/site/Footer";

import AppointmentDialog from "@/components/site/AppointmentDialog";
import AIChat from "@/components/site/AIChat";
import FloatingActions from "@/components/site/FloatingActions";
import ScrollProgress from "@/components/site/ScrollProgress";

function App() {
  const [apptOpen, setApptOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [preDept, setPreDept] = useState(null);

  // Dark mode init from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("itm-theme");
    if (saved === "dark") document.documentElement.classList.add("dark");
  }, []);

  const openAppt = (dept = null) => {
    setPreDept(dept);
    setApptOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ScrollProgress />
      <TopBar />
      <Navbar onBook={() => openAppt()} />

      <main>
        <Hero onBook={() => openAppt()} />
        <Stats />
        <About />
        <Departments onBook={(d) => openAppt(d)} />
        <Doctors onBook={() => openAppt()} />
        <Facilities />
        <Emergency />
        <HealthPackages onBook={() => openAppt()} />
        <PatientJourney />
        <Testimonials />
        <Gallery />
        <Insurance />
        <Blog />
        <FAQ />
        <Contact />
      </main>

      <Footer />

      <FloatingActions onOpenChat={() => setChatOpen(true)} />
      <AppointmentDialog
        open={apptOpen}
        onOpenChange={setApptOpen}
        preselectedDepartment={preDept}
      />
      <AIChat open={chatOpen} onOpenChange={setChatOpen} />
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
