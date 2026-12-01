import React, { useState } from 'react';
import { HOSPITALS_DATA, Hospital, PatientReview } from './data/hospitals';
import { Navbar } from './components/Navbar';
import { CartoonWorldMap } from './components/CartoonWorldMap';
import { HospitalComparison } from './components/HospitalComparison';
import { HospitalDetailModal } from './components/HospitalDetailModal';
import { AppointmentModal } from './components/AppointmentModal';
import { EpigeneticsLabSimulator } from './components/EpigeneticsLabSimulator';
import { PatientReviewsSection } from './components/PatientReviewsSection';
import { LiveConsultationDrawer } from './components/LiveConsultationDrawer';
import { LongevityNews } from './components/LongevityNews';
import { SuccessStoriesSection } from './components/SuccessStoriesSection';
import { BookingConciergeSection } from './components/BookingConciergeSection';
import { Footer } from './components/Footer';
import { MedicalOverviewVideoModal } from './components/MedicalOverviewVideoModal';
import { MessageSquareHeart, Sparkles } from 'lucide-react';

const STORAGE_KEY_CUSTOM_REVIEWS = 'chronogene_custom_reviews_v1';

interface StoredCustomReview {
  hospitalId: string;
  review: PatientReview;
}

function hydrateHospitalsWithStoredReviews(): Hospital[] {
  if (typeof window === 'undefined') return HOSPITALS_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_REVIEWS);
    if (!raw) return HOSPITALS_DATA;
    const saved: StoredCustomReview[] = JSON.parse(raw);
    if (!Array.isArray(saved) || saved.length === 0) return HOSPITALS_DATA;
    return HOSPITALS_DATA.map((h) => {
      const extras = saved.filter((item) => item.hospitalId === h.id).map((item) => item.review);
      if (extras.length === 0) return h;
      return {
        ...h,
        reviewsCount: h.reviewsCount + extras.length,
        reviews: [...extras, ...h.reviews],
      };
    });
  } catch {
    return HOSPITALS_DATA;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'map' | 'comparison' | 'stories' | 'lab' | 'news' | 'booking' | 'reviews'>('map');
  const [hospitals, setHospitals] = useState<Hospital[]>(() => hydrateHospitalsWithStoredReviews());
  const [selectedHospitalForModal, setSelectedHospitalForModal] = useState<Hospital | null>(null);

  // Hospital Comparison State (up to 3 hospitals)
  const [selectedComparisonIds, setSelectedComparisonIds] = useState<string[]>([
    'mayo-clinic',
    'harvard-glenn',
    'clinique-la-prairie',
  ]);

  // Booking Modal
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingInitialHospital, setBookingInitialHospital] = useState<Hospital | null>(null);

  // Live Consultation Drawer
  const [isConsultDrawerOpen, setIsConsultDrawerOpen] = useState(false);
  const [consultHospitalContext, setConsultHospitalContext] = useState<Hospital | null>(null);
  const [consultInitialTopic, setConsultInitialTopic] = useState<string | null>(null);
  const [isOverviewVideoOpen, setIsOverviewVideoOpen] = useState(false);

  const handleSelectHospital = (hospital: Hospital) => {
    setSelectedHospitalForModal(hospital);
    setConsultHospitalContext(hospital);
  };

  const handleBookHospital = (hospital: Hospital) => {
    setBookingInitialHospital(hospital);
    setConsultHospitalContext(hospital);
    setIsBookingModalOpen(true);
  };

  const handleToggleCompare = (hospitalId: string) => {
    setSelectedComparisonIds((prev) => {
      if (prev.includes(hospitalId)) {
        return prev.filter((id) => id !== hospitalId);
      }
      if (prev.length < 3) {
        return [...prev, hospitalId];
      }
      // Replace the last one if already 3
      return [prev[0], prev[1], hospitalId];
    });
  };

  const handleSelectComparisonSlot = (index: number, newId: string) => {
    setSelectedComparisonIds((prev) => {
      const copy = [...prev];
      copy[index] = newId;
      return copy;
    });
  };

  const handleRemoveComparisonHospital = (removeId: string) => {
    setSelectedComparisonIds((prev) => prev.filter((id) => id !== removeId));
  };

  const handleAddComparisonHospital = (addId: string) => {
    setSelectedComparisonIds((prev) => {
      if (prev.length < 3 && !prev.includes(addId)) {
        return [...prev, addId];
      }
      return prev;
    });
  };

  const handleAddReview = (
    hospitalId: string,
    reviewData: Omit<PatientReview, 'id' | 'date' | 'verified'>
  ) => {
    const newReview: PatientReview = {
      ...reviewData,
      id: 'rev-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      verified: true,
    };

    setHospitals((prevHospitals) =>
      prevHospitals.map((h) => {
        if (h.id === hospitalId) {
          return {
            ...h,
            reviewsCount: h.reviewsCount + 1,
            reviews: [newReview, ...h.reviews],
          };
        }
        return h;
      })
    );

    // Persist custom review locally
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_REVIEWS);
      const prevList: StoredCustomReview[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        STORAGE_KEY_CUSTOM_REVIEWS,
        JSON.stringify([{ hospitalId, review: newReview }, ...(Array.isArray(prevList) ? prevList : [])])
      );
    } catch {
      // Ignore storage quota errors
    }

    // Also update modal hospital if currently viewed
    if (selectedHospitalForModal && selectedHospitalForModal.id === hospitalId) {
      setSelectedHospitalForModal((prev) =>
        prev
          ? {
              ...prev,
              reviewsCount: prev.reviewsCount + 1,
              reviews: [newReview, ...prev.reviews],
            }
          : null
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Universal Top Bar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
        }}
        onOpenConsult={() => setIsConsultDrawerOpen(true)}
        comparisonCount={selectedComparisonIds.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'map' && (
          <CartoonWorldMap
            onSelectHospital={handleSelectHospital}
            onBookHospital={handleBookHospital}
            comparisonIds={selectedComparisonIds}
            onToggleCompare={handleToggleCompare}
            onGoToComparison={() => setActiveTab('comparison')}
            onGoToStarshipStory={() => setActiveTab('stories')}
            onOpenOverviewVideo={() => setIsOverviewVideoOpen(true)}
          />
        )}

        {activeTab === 'comparison' && (
          <HospitalComparison
            selectedHospitalIds={selectedComparisonIds}
            onSelectHospitalId={handleSelectComparisonSlot}
            onRemoveHospitalId={handleRemoveComparisonHospital}
            onAddHospitalId={handleAddComparisonHospital}
            onViewDetails={handleSelectHospital}
            onBookHospital={handleBookHospital}
          />
        )}

        {activeTab === 'stories' && (
          <SuccessStoriesSection
            hospitals={hospitals}
            onSelectHospital={handleSelectHospital}
            onBookHospital={handleBookHospital}
            onOpenConsultWithTopic={(topic) => {
              setConsultInitialTopic(topic);
              setIsConsultDrawerOpen(true);
            }}
          />
        )}

        {activeTab === 'lab' && (
          <EpigeneticsLabSimulator
            onSelectHospital={handleSelectHospital}
            onBookHospital={handleBookHospital}
          />
        )}

        {activeTab === 'news' && (
          <LongevityNews
            onOpenConsultWithTopic={(topic) => {
              setConsultInitialTopic(topic);
              setIsConsultDrawerOpen(true);
            }}
            onGoToHospitalBooking={() => {
              setBookingInitialHospital(hospitals[0]);
              setIsBookingModalOpen(true);
            }}
          />
        )}

        {activeTab === 'booking' && (
          <BookingConciergeSection
            onStartBookingModal={handleBookHospital}
            onSelectHospital={handleSelectHospital}
            onOpenConsultWithTopic={(topic) => {
              setConsultInitialTopic(topic);
              setIsConsultDrawerOpen(true);
            }}
          />
        )}

        {activeTab === 'reviews' && (
          <PatientReviewsSection
            hospitals={hospitals}
            onAddReview={handleAddReview}
            onBookHospital={handleBookHospital}
          />
        )}
      </main>

      {/* Hospital Detail Modal */}
      <HospitalDetailModal
        hospital={selectedHospitalForModal}
        onClose={() => setSelectedHospitalForModal(null)}
        onBook={handleBookHospital}
        onAddReview={handleAddReview}
      />

      {/* 5-Step Appointment & International Travel Modal */}
      <AppointmentModal
        isOpen={isBookingModalOpen}
        initialHospital={bookingInitialHospital}
        onClose={() => setIsBookingModalOpen(false)}
      />

      {/* Real-time Consultation Window Drawer */}
      <LiveConsultationDrawer
        isOpen={isConsultDrawerOpen}
        onClose={() => {
          setIsConsultDrawerOpen(false);
          setConsultInitialTopic(null);
        }}
        currentHospitalContext={consultHospitalContext}
        initialTopic={consultInitialTopic}
        onOpenBooking={() => {
          setIsConsultDrawerOpen(false);
          setIsBookingModalOpen(true);
        }}
      />

      {/* Floating Consultation Launcher Pill (Fixed Bottom Right) */}
      {!isConsultDrawerOpen && (
        <button
          onClick={() => {
            setConsultInitialTopic(null);
            setIsConsultDrawerOpen(true);
          }}
          className="cursor-pointer fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 ring-2 ring-white/60"
        >
          <div className="relative">
            <img
              src="/src/assets/images/cartoon_doctor_avatar_1793004324926.jpg"
              alt="Dr. Chrono"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-white"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-teal-700" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold leading-tight">实时咨询 Dr. Chrono</div>
            <div className="text-[10px] text-teal-200 leading-tight">表观时钟与医院顾问</div>
          </div>
          <MessageSquareHeart className="w-4 h-4 text-teal-200" />
        </button>
      )}

      {/* Academic & Medical References Footer */}
      <Footer
        onGoToNews={() => setActiveTab('news')}
        onGoToStories={() => setActiveTab('stories')}
        onOpenOverviewVideo={() => setIsOverviewVideoOpen(true)}
      />

      {/* English Medical Overview & 11-Institution Documentary Video Studio */}
      <MedicalOverviewVideoModal
        isOpen={isOverviewVideoOpen}
        onClose={() => setIsOverviewVideoOpen(false)}
      />
    </div>
  );
}
