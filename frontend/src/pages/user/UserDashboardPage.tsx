import { useState, useEffect, useRef } from 'react';
import { 
  CreditCard, CheckCircle2, MapPin
} from 'lucide-react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { Calendar as PrimeCalendar } from 'primereact/calendar';

import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/authSlice';
import { movieService } from '../../api/movieService';
import { bookingService } from '../../api/bookingService';
import { userService } from '../../api/userService';
import { paymentService } from '../../api/paymentService';

export const UserDashboardPage = () => {
  const { user, token, activeTab } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const toast = useRef<Toast>(null);

  // Lists
  const [moviesList, setMoviesList] = useState<any[]>([]);
  const [userBookings, setUserBookings] = useState<any[]>([]);

  // Search & Filters
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [showsLookup, setShowsLookup] = useState<{ [key: number]: any }>({});



  // Booking Flow State
  const [bookingMovie, setBookingMovie] = useState<any>(null);
  const [bookingStep, setBookingStep] = useState(1); // 1: details, 2: theatre/show, 3: seat, 4: summary, 5: payment, 6: success
  const [movieShows, setMovieShows] = useState<any[]>([]);
  const [selectedShow, setSelectedShow] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [bookedSeatsList, setBookedSeatsList] = useState<string[]>([]);

  // Created Booking Details
  const [createdBooking, setCreatedBooking] = useState<any>(null);

  // Payment Form State
  const [paymentForm, setPaymentForm] = useState<{
    cardholderName: string;
    cardNumber: string;
    expiryDate: Date | null;
    cvv: string;
    paymentMethod: string;
  }>({
    cardholderName: '',
    cardNumber: '',
    expiryDate: null,
    cvv: '',
    paymentMethod: 'CARD'
  });
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [createdPayment, setCreatedPayment] = useState<any>(null);

  // Profile Form States
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
    password: ''
  });

  // Selected Booking Details Dialog
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<any>(null);
  const [detailsDialogVisible, setDetailsDialogVisible] = useState(false);



  const cities = [
    { label: 'All Cities', value: 'null' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Mumbai', value: 'Mumbai' },
    { label: 'Bangalore', value: 'Bangalore' },
    { label: 'New York', value: 'New York' },
    { label: 'Chicago', value: 'Chicago' },
  ];

  const fetchCatalogData = async () => {
    try {
      const response = await movieService.getAllMovies();
      setMoviesList(response.data.filter((m: any) => m.isActive !== false));
      
      const showsRes = await movieService.getAllShows();
      const lookup: { [key: number]: any } = {};
      showsRes.data.forEach((s: any) => {
        lookup[s.showId] = s;
      });
      setShowsLookup(lookup);
    } catch (err) {
      console.error('Error fetching catalog data:', err);
    }
  };

  const fetchUserBookings = async () => {
    if (!user?.id) return;
    try {
      const res = await bookingService.getBookingsByUser(user.id);
      setUserBookings(res.data);
    } catch (err) {
      console.error('Error fetching user bookings:', err);
    }
  };

  useEffect(() => {
    fetchCatalogData();
  }, []);

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchUserBookings();
    } else if (activeTab === 'profile' && user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phoneNumber || '',
        addressLine: user.addressLine || '',
        city: user.city || '',
        state: user.state || '',
        pincode: user.pincode?.toString() || '',
        password: ''
      });
    }
  }, [activeTab, user]);

  useEffect(() => {
    if (bookingMovie) {
      movieService.getShowsByMovie(bookingMovie.movieId || bookingMovie.id)
        .then(res => {
          setMovieShows(res.data);
        })
        .catch(err => {
          console.error('Error fetching shows for movie:', err);
          setMovieShows([]);
        });
    }
  }, [bookingMovie]);

  // Render all active movies directly without filtering or pagination limit
  const paginatedMovies = moviesList;

  // Group shows by Theatre and filter out past shows
  const getShowsGroupedByTheatre = () => {
    const grouped: { [key: string]: { theatreName: string; city: string; shows: any[] } } = {};
    movieShows.forEach(show => {
      if (show.screen && show.screen.theatre && show.isActive !== false) {
        const theatre = show.screen.theatre;
        
        // Filter by City if selected
        if (selectedCity && selectedCity !== '' && theatre.city.toLowerCase() !== selectedCity.toLowerCase()) {
          return;
        }

        // Keep shows that happen today or in the future
        const todayStr = new Date().toLocaleDateString('sv-SE'); // Local YYYY-MM-DD
        if (show.showDate < todayStr) {
          return;
        }

        if (!grouped[theatre.theatreId]) {
          grouped[theatre.theatreId] = {
            theatreName: theatre.theatreName,
            city: theatre.city,
            shows: []
          };
        }
        grouped[theatre.theatreId].shows.push(show);
      }
    });
    return Object.values(grouped);
  };

  const handleSelectShowtime = (show: any) => {
    setSelectedShow(show);
    setSelectedSeats([]);
    
    // Fetch real bookings for this show to parse already booked seats
    bookingService.getBookingsByShow(show.showId)
      .then(res => {
        const bookings = res.data || [];
        const booked: string[] = [];
        bookings.forEach((b: any) => {
          if (b.bookingStatus === 'BOOKED' && b.seatsList) {
            b.seatsList.split(',').forEach((seat: string) => {
              const cleaned = seat.trim();
              if (cleaned && !booked.includes(cleaned)) {
                booked.push(cleaned);
              }
            });
          }
        });
        setBookedSeatsList(booked);
      })
      .catch(err => {
        console.error('Error fetching bookings for show:', err);
        setBookedSeatsList([]);
      });

    setBookingStep(3); // Go to seat layout map
  };

  const handleSeatClick = (seatCode: string) => {
    if (bookedSeatsList.includes(seatCode)) return;

    if (selectedSeats.includes(seatCode)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatCode));
    } else {
      setSelectedSeats([...selectedSeats, seatCode]);
    }
  };

  const handleConfirmSeats = () => {
    if (selectedSeats.length === 0) {
      toast.current?.show({ severity: 'warn', summary: 'No Seats Selected', detail: 'Select at least one seat to proceed.' });
      return;
    }
    setBookingStep(4); // Go to summary
  };

  const handleCreateBooking = async () => {
    if (!selectedShow || selectedSeats.length === 0 || !user?.id) return;

    const ticketPrice = selectedShow.ticketPrice || 15.0;
    const subtotal = ticketPrice * selectedSeats.length;
    const gst = subtotal * 0.18;
    const grandTotal = parseFloat((subtotal + gst).toFixed(2));

    try {
      const payload = {
        userId: user.id,
        showId: selectedShow.showId,
        seatsBooked: selectedSeats.length,
        totalAmount: grandTotal,
        bookingStatus: 'BOOKED',
        seatsList: selectedSeats.join(', ')
      };

      const res = await bookingService.createBooking(payload);
      setCreatedBooking(res.data);
      setBookingStep(5); // Proceed to Payment checkout
      toast.current?.show({
        severity: 'info',
        summary: 'Seats Reserved',
        detail: 'Complete your payment now.',
        life: 3000
      });
    } catch (err: any) {
      const msg = err.response?.data?.errorMessage || 'Failed to reserve seats';
      toast.current?.show({ severity: 'error', summary: 'Booking Failed', detail: msg, life: 4000 });
    }
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdBooking) return;

    // Validate Card Number
    const cleanCardNum = paymentForm.cardNumber.replace(/[\s-]/g, '');
    const isDigitsOnly = /^\d+$/.test(cleanCardNum);
    if (!isDigitsOnly || (cleanCardNum.length !== 12 && cleanCardNum.length !== 16)) {
      toast.current?.show({
        severity: 'error',
        summary: 'Invalid Card Number',
        detail: 'Card number must be exactly 12 or 16 digits.',
        life: 4000
      });
      return;
    }

    // Validate Expiry Date
    if (!paymentForm.expiryDate) {
      toast.current?.show({
        severity: 'error',
        summary: 'Expiry Date Required',
        detail: 'Please select a valid expiry date.',
        life: 4000
      });
      return;
    }

    const today = new Date();
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const selectedExpiry = new Date(paymentForm.expiryDate.getFullYear(), paymentForm.expiryDate.getMonth(), 1);
    
    if (selectedExpiry < currentMonthStart) {
      toast.current?.show({
        severity: 'error',
        summary: 'Card Expired',
        detail: 'Expiry date cannot be in the past.',
        life: 4000
      });
      return;
    }

    // Validate CVV
    const isCvvValid = /^\d{3,4}$/.test(paymentForm.cvv);
    if (!isCvvValid) {
      toast.current?.show({
        severity: 'error',
        summary: 'Invalid CVV',
        detail: 'CVV must be 3 or 4 digits.',
        life: 4000
      });
      return;
    }

    setIsProcessingPayment(true);

    try {
      const payload = {
        bookingId: createdBooking.bookingId,
        amount: createdBooking.totalAmount,
        paymentMethod: paymentForm.paymentMethod,
        cardholderName: paymentForm.cardholderName,
        idempotencyKey: `IDEM-${createdBooking.bookingId}`
      };

      const res = await paymentService.processPayment(payload);
      setCreatedPayment(res.data);
      setIsProcessingPayment(false);
      setBookingStep(6); // Success ticket screen
      fetchUserBookings();
      toast.current?.show({
        severity: 'success',
        summary: 'Payment Successful',
        detail: 'Ticket booked successfully!',
        life: 3000
      });
    } catch (err: any) {
      setIsProcessingPayment(false);
      const msg = err.response?.data?.errorMessage || 'Payment transaction failed';
      toast.current?.show({ severity: 'error', summary: 'Payment Failed', detail: msg, life: 4000 });
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    try {
      await bookingService.cancelBooking(bookingId);
      toast.current?.show({ severity: 'success', summary: 'Booking Cancelled', detail: 'Your booking has been cancelled.', life: 3000 });
      fetchUserBookings();
    } catch (err: any) {
      const msg = err.response?.data?.errorMessage || 'Cancellation failed';
      toast.current?.show({ severity: 'error', summary: 'Error', detail: msg, life: 4000 });
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    try {
      const updatedUser = {
        ...user,
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phoneNumber: profileForm.phoneNumber,
        addressLine: profileForm.addressLine,
        city: profileForm.city,
        state: profileForm.state,
        pincode: profileForm.pincode ? parseInt(profileForm.pincode) : null,
      };

      if (profileForm.password) {
        (updatedUser as any).password = profileForm.password;
      }

      const response = await userService.updateUser(user.id, updatedUser);
      dispatch(setCredentials({ user: response.data, token: token || '' }));
      toast.current?.show({ severity: 'success', summary: 'Profile Updated', detail: 'Settings saved successfully.', life: 3000 });
    } catch (err: any) {
      const msg = err.response?.data?.errorMessage || 'Failed to update profile settings';
      toast.current?.show({ severity: 'error', summary: 'Error', detail: msg, life: 4000 });
    }
  };

  const viewBookingDetails = (booking: any) => {
    setSelectedBookingDetails(booking);
    setDetailsDialogVisible(true);
  };

  // DataTable templates
  const bookingIdTemplate = (rowData: any) => <span style={{ fontWeight: 600 }}>#{rowData.bookingId}</span>;
  
  const statusTemplate = (rowData: any) => {
    const isBooked = rowData.bookingStatus === 'BOOKED';
    return (
      <span 
        style={{ 
          padding: '0.35rem 0.65rem', 
          borderRadius: '20px', 
          fontSize: '0.75rem', 
          fontWeight: 700,
          backgroundColor: isBooked ? 'rgba(46, 196, 182, 0.12)' : 'rgba(229, 9, 20, 0.12)',
          color: isBooked ? '#2ec4b6' : '#e50914',
          border: isBooked ? '1px solid rgba(46, 196, 182, 0.2)' : '1px solid rgba(229, 9, 20, 0.2)'
        }}
      >
        {rowData.bookingStatus}
      </span>
    );
  };

  const amountTemplate = (rowData: any) => <span style={{ color: '#c5a059', fontWeight: 600 }}>₹{rowData.totalAmount.toFixed(2)}</span>;
  
  const actionTemplate = (rowData: any) => {
    return (
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button 
          label="View Details" 
          icon="pi pi-eye" 
          onClick={() => viewBookingDetails(rowData)} 
          className="p-button-text p-button-sm"
          style={{ fontSize: '0.8rem', padding: '0.35rem 0.7rem', color: '#c5a059' }}
        />
        {rowData.bookingStatus === 'BOOKED' && (
          <Button 
            label="Cancel Booking" 
            icon="pi pi-trash" 
            onClick={() => handleCancelBooking(rowData.bookingId)} 
            className="p-button-danger p-button-text p-button-sm"
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.7rem' }}
          />
        )}
      </div>
    );
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#0b0c10' }}>
      <Toast ref={toast} />



      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem', padding: '2rem 0' }}>
        
        {/* ==================== BROWSE/BOOK MOVIES TAB ==================== */}
        {activeTab === 'movies' && bookingStep === 1 && (
          <div style={{ maxWidth: '100%', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Hero Billboard */}
            {moviesList.length > 0 && (
              <section 
                style={{
                  position: 'relative',
                  height: '380px',
                  width: '100%',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'linear-gradient(to right, #0b0c10 40%, transparent 100%), url(https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1200) center/cover no-repeat',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '3rem',
                  border: '1px solid rgba(255,255,255,0.06)'
                }}
              >
                <div style={{ maxWidth: '500px', zIndex: 2 }}>
                  <span style={{ backgroundColor: '#e50914', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '0.35rem 0.75rem', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '1px' }}>Trending No. 1</span>
                  <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '1rem 0 0.5rem 0', color: '#f5f5f7', lineHeight: '1.2' }}>{moviesList[0].title}</h1>
                  <p style={{ color: '#8b949e', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: '1.5', height: '60px', overflow: 'hidden' }}>{moviesList[0].description}</p>
                  <Button 
                    label="Book Tickets Now" 
                    icon="pi pi-ticket" 
                    onClick={() => { setBookingMovie(moviesList[0]); setBookingStep(2); }} 
                    style={{ backgroundColor: '#e50914', borderColor: '#e50914', borderRadius: '24px', padding: '0.6rem 1.5rem', fontWeight: 600 }} 
                  />
                </div>
              </section>
            )}



            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '2rem' }}>
              {paginatedMovies.map((movie) => (
                <div 
                  key={movie.movieId || movie.id} 
                  className="glass-card" 
                  style={{ 
                    display: 'flex', 
                    overflow: 'hidden', 
                    height: '210px' 
                  }}
                >
                  <img 
                    src={movie.posterUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=200'} 
                    alt={movie.title} 
                    style={{ width: '130px', objectFit: 'cover' }} 
                  />
                  <div style={{ flex: 1, padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#f5f5f7', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{movie.title}</h3>
                        <span style={{ fontSize: '0.75rem', border: '1px solid #c5a059', color: '#c5a059', padding: '0.15rem 0.45rem', borderRadius: '6px', fontWeight: 700, whiteSpace: 'nowrap' }}>{movie.certificate}</span>
                      </div>
                      <span style={{ fontSize: '0.85rem', color: '#8b949e', display: 'block', marginTop: '0.35rem' }}>{movie.genre} | {movie.language}</span>
                      <span style={{ fontSize: '0.85rem', color: '#c5a059', display: 'block', marginTop: '0.25rem' }}>⌛ {movie.duration} mins</span>
                    </div>
                    <Button 
                      label="Get Tickets" 
                      onClick={() => { setBookingMovie(movie); setBookingStep(2); }} 
                      style={{ width: '100%', backgroundColor: '#e50914', borderColor: '#e50914', borderRadius: '8px', fontSize: '0.9rem', padding: '0.5rem 0', fontWeight: 600 }}
                    />
                  </div>
                </div>
              ))}
              {paginatedMovies.length === 0 && (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: '#8b949e' }}>
                  No active movies found matching your filters.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== STEP 2: SELECT THEATRE & SHOWTIME ==================== */}
        {activeTab === 'movies' && bookingStep === 2 && bookingMovie && (
          <div style={{ maxWidth: '900px', width: '100%', margin: '0 auto', padding: '0 2rem' }}>
            
            {/* Header / Back */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
              <Button icon="pi pi-chevron-left" onClick={() => { setBookingStep(1); setBookingMovie(null); }} className="p-button-text p-button-secondary" style={{ color: '#8b949e' }} />
              <div>
                <span style={{ color: '#8b949e', fontSize: '0.85rem' }}>Select Show for</span>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f5f5f7', margin: 0 }}>{bookingMovie.title}</h2>
              </div>
            </div>

            {/* City Selector */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem', padding: '1rem', background: '#1f2833', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <MapPin size={18} style={{ color: '#c5a059' }} />
              <span style={{ color: '#f5f5f7', fontSize: '0.9rem' }}>Choose your location:</span>
              <Dropdown 
                value={selectedCity} 
                options={cities} 
                onChange={(e) => setSelectedCity(e.value)} 
                placeholder="Select City" 
                style={{ width: '180px', backgroundColor: '#0b0c10', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px' }} 
              />
            </div>

            {/* Grouped Shows list (Scrollable) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '500px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {getShowsGroupedByTheatre().map((tGroup: any) => (
                <div key={tGroup.theatreName} style={{ background: '#1f2833', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: '#f5f5f7' }}>{tGroup.theatreName}</h3>
                    <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>{tGroup.city}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {tGroup.shows.map((show: any) => (
                      <button 
                        key={show.showId}
                        onClick={() => handleSelectShowtime(show)}
                        style={{
                          background: '#0b0c10',
                          border: '1px solid rgba(255,255,255,0.08)',
                          color: '#fff',
                          borderRadius: '8px',
                          padding: '0.75rem 1rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.2s'
                        }}
                      >
                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#c5a059' }}>{show.showTime?.substring(0, 5)}</div>
                        <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: '0.15rem' }}>{show.showDate}</div>
                        <div style={{ fontSize: '0.7rem', color: '#2ec4b6', marginTop: '0.25rem' }}>₹{show.ticketPrice?.toFixed(2)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {getShowsGroupedByTheatre().length === 0 && (
                <div style={{ textAlign: 'center', padding: '4rem', color: '#8b949e' }}>
                  No future shows scheduled at this theatre. Check back later!
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== STEP 3: SEAT SELECTION LAYOUT ==================== */}
        {activeTab === 'movies' && bookingStep === 3 && selectedShow && (
          <div style={{ maxWidth: '900px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            
            {/* Header */}
            <div style={{ alignSelf: 'stretch', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <Button icon="pi pi-chevron-left" onClick={() => setBookingStep(2)} className="p-button-text p-button-secondary" style={{ color: '#8b949e' }} />
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f5f5f7', margin: 0 }}>Choose Seats</h3>
                  <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>{selectedShow.screen?.screenName} • {selectedShow.showTime?.substring(0, 5)}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>Selected Seats:</span>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#c5a059' }}>{selectedSeats.join(', ') || 'None'}</div>
              </div>
            </div>

            {/* Screen Banner */}
            <div style={{ width: '80%', height: '8px', background: 'linear-gradient(to bottom, #2ec4b6, transparent)', borderRadius: '50%', marginBottom: '1rem', boxShadow: '0px 4px 10px rgba(46, 196, 182, 0.4)' }} />
            <div style={{ color: '#8b949e', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '3rem' }}>Screen Direction</div>

            {/* Seats Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '3rem', width: '100%', alignItems: 'center' }}>
              {Array.from({ length: 6 }).map((_, rIdx) => {
                const rowChar = String.fromCharCode(65 + rIdx);
                return (
                  <div key={rowChar} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ width: '20px', color: '#8b949e', fontSize: '0.8rem', fontWeight: 700 }}>{rowChar}</span>
                    {Array.from({ length: 10 }).map((_, cIdx) => {
                      const colNum = cIdx + 1;
                      const seatCode = `${rowChar}${colNum}`;
                      const isBooked = bookedSeatsList.includes(seatCode);
                      const isSelected = selectedSeats.includes(seatCode);

                      let bg = '#2ec4b6'; // Green: Available
                      if (isBooked) bg = '#e50914'; // Red: Booked
                      else if (isSelected) bg = '#1d4ed8'; // Blue: Selected

                      return (
                        <button
                          key={seatCode}
                          disabled={isBooked}
                          onClick={() => handleSeatClick(seatCode)}
                          style={{
                            width: '32px',
                            height: '32px',
                            backgroundColor: bg,
                            border: 'none',
                            borderRadius: '4px',
                            color: '#fff',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: isBooked ? 'not-allowed' : 'pointer',
                            opacity: isBooked ? 0.35 : 1,
                            transition: 'all 0.15s'
                          }}
                        >
                          {colNum}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Seat Map Legend */}
            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', marginBottom: '2rem', padding: '1rem', background: '#1f2833', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '16px', height: '16px', backgroundColor: '#e50914', borderRadius: '3px' }} />
                <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>Booked (Red)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '16px', height: '16px', backgroundColor: '#2ec4b6', borderRadius: '3px' }} />
                <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>Available (Green)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '16px', height: '16px', backgroundColor: '#1d4ed8', borderRadius: '3px' }} />
                <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>Selected (Blue)</span>
              </div>
            </div>

            {/* Proceed Button */}
            <Button 
              label={`Review Selection (${selectedSeats.length} Seats)`} 
              icon="pi pi-check" 
              onClick={handleConfirmSeats} 
              style={{ backgroundColor: '#c5a059', borderColor: '#c5a059', borderRadius: '24px', padding: '0.75rem 2rem', fontWeight: 600 }} 
            />
          </div>
        )}

        {/* ==================== STEP 4: BOOKING SUMMARY ==================== */}
        {activeTab === 'movies' && bookingStep === 4 && selectedShow && (
          <div style={{ maxWidth: '500px', width: '100%', margin: '0 auto', padding: '0 2rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f5f5f7', marginBottom: '1.5rem', textAlign: 'center' }}>Booking Review</h2>
            
            <div className="glass-panel" style={{ padding: '2.25rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <span style={{ color: '#8b949e', fontSize: '0.8rem', textTransform: 'uppercase' }}>Movie Selection</span>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#f5f5f7', margin: '0.25rem 0 0 0' }}>{bookingMovie.title}</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1rem' }}>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.8rem' }}>Theatre</span>
                  <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>{selectedShow.screen?.theatre?.theatreName}</div>
                </div>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.8rem' }}>Screen Layout</span>
                  <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>{selectedShow.screen?.screenName} ({selectedShow.screen?.screenType})</div>
                </div>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.8rem' }}>Date & Time</span>
                  <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>{selectedShow.showDate} @ {selectedShow.showTime?.substring(0, 5)}</div>
                </div>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.8rem' }}>Selected Seats</span>
                  <div style={{ fontWeight: 700, color: '#c5a059', fontSize: '0.95rem' }}>{selectedSeats.join(', ')}</div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#8b949e', marginBottom: '0.35rem' }}>
                  <span>Ticket price x {selectedSeats.length}</span>
                  <span>₹{(selectedShow.ticketPrice * selectedSeats.length).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#8b949e', marginBottom: '0.5rem' }}>
                  <span>GST/Tax (18%)</span>
                  <span>₹{((selectedShow.ticketPrice * selectedSeats.length) * 0.18).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 700, color: '#fff', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '0.75rem' }}>
                  <span>Grand Total</span>
                  <span style={{ color: '#c5a059' }}>₹{((selectedShow.ticketPrice * selectedSeats.length) * 1.18).toFixed(2)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <Button label="Back" onClick={() => setBookingStep(3)} className="p-button-text p-button-secondary" style={{ flex: 1, color: '#8b949e' }} />
                <Button label="Reserve Seats" onClick={handleCreateBooking} style={{ flex: 2, backgroundColor: '#e50914', borderColor: '#e50914', fontWeight: 600 }} />
              </div>
            </div>
          </div>
        )}

        {/* ==================== STEP 5: INTERACTIVE PAYMENT CHECKOUT ==================== */}
        {activeTab === 'movies' && bookingStep === 5 && createdBooking && (
          <div style={{ maxWidth: '500px', width: '100%', margin: '0 auto', padding: '0 2rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f5f5f7', marginBottom: '1.5rem', textAlign: 'center' }}>Secure Payment</h2>
            
            <form onSubmit={handleProcessPayment} className="p-fluid glass-panel" style={{ padding: '2.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ textAlign: 'center', background: '#0b0c10', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: '0.8rem', color: '#8b949e', display: 'block' }}>Booking Reference</span>
                <strong style={{ fontSize: '1.1rem', color: '#f5f5f7' }}>{createdBooking.bookingReference}</strong>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#c5a059', marginTop: '0.25rem' }}>₹{createdBooking.totalAmount.toFixed(2)}</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Cardholder Name</label>
                <InputText 
                  value={paymentForm.cardholderName} 
                  onChange={(e) => setPaymentForm({ ...paymentForm, cardholderName: e.target.value })} 
                  placeholder="John Doe" 
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Card Number</label>
                <div style={{ position: 'relative' }}>
                  <CreditCard size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }} />
                  <InputText 
                    value={paymentForm.cardNumber} 
                    onChange={(e) => setPaymentForm({ ...paymentForm, cardNumber: e.target.value })} 
                    placeholder="1234 5678 1234 5678" 
                    style={{ paddingLeft: '2.5rem' }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Expiry Date</label>
                  <PrimeCalendar 
                    value={paymentForm.expiryDate} 
                    onChange={(e) => setPaymentForm({ ...paymentForm, expiryDate: e.value as Date })} 
                    view="month" 
                    dateFormat="mm/yy" 
                    placeholder="MM/YY" 
                    minDate={new Date()}
                    showIcon
                    required
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>CVV</label>
                  <InputText 
                    type="password"
                    maxLength={3}
                    value={paymentForm.cvv} 
                    onChange={(e) => setPaymentForm({ ...paymentForm, cvv: e.target.value })} 
                    placeholder="123" 
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                label={isProcessingPayment ? "Processing Transaction..." : `Pay ₹${createdBooking.totalAmount.toFixed(2)} Now`} 
                icon="pi pi-credit-card"
                disabled={isProcessingPayment}
                style={{ backgroundColor: '#2ec4b6', borderColor: '#2ec4b6', fontWeight: 600, marginTop: '0.5rem', padding: '0.75rem 0' }}
              />
            </form>
          </div>
        )}

        {/* ==================== STEP 6: BOOKING SUCCESS TICKET ==================== */}
        {activeTab === 'movies' && bookingStep === 6 && createdBooking && (
          <div style={{ maxWidth: '480px', width: '100%', margin: '0 auto', padding: '0 2rem', textAlign: 'center' }}>
            <CheckCircle2 size={64} style={{ color: '#2ec4b6', marginBottom: '1.5rem' }} />
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>Transaction Complete!</h2>
            <p style={{ color: '#8b949e', fontSize: '0.95rem', marginBottom: '2rem' }}>Your tickets have been successfully issued.</p>
            
            {/* Ticket Card Layout */}
            <div style={{ background: 'linear-gradient(135deg, #1f2833 0%, #1e1e24 100%)', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', position: 'relative' }}>
              {/* Ticket Top Section */}
              <div style={{ padding: '2rem', borderBottom: '1px dashed rgba(255,255,255,0.1)' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#c5a059', fontWeight: 700, letterSpacing: '1px' }}>Official E-Ticket</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', margin: '0.5rem 0 0 0' }}>{bookingMovie.title}</h3>
                <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>{bookingMovie.genre} • {bookingMovie.language}</span>
              </div>

              {/* Ticket Middle Section */}
              <div style={{ padding: '1.5rem 2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', textAlign: 'left', borderBottom: '1px dashed rgba(255,255,255,0.1)' }}>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>Theatre</span>
                  <div style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>{selectedShow.screen?.theatre?.theatreName}</div>
                </div>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>Screen</span>
                  <div style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>{selectedShow.screen?.screenName}</div>
                </div>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>Date & Showtime</span>
                  <div style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>{selectedShow.showDate} @ {selectedShow.showTime?.substring(0, 5)}</div>
                </div>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>Seats Assigned</span>
                  <div style={{ color: '#c5a059', fontSize: '0.95rem', fontWeight: 700 }}>{selectedSeats.join(', ')}</div>
                </div>
              </div>

              {/* Ticket Bottom Section */}
              <div style={{ padding: '1.5rem 2rem', backgroundColor: 'rgba(0,0,0,0.12)', textAlign: 'left', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>Booking ID</span>
                  <div style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 600 }}>#{createdBooking.bookingId}</div>
                </div>
                {createdPayment && (
                  <div>
                    <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>Payment Ref</span>
                    <div style={{ color: '#2ec4b6', fontSize: '0.85rem', fontWeight: 600 }}>{createdPayment.paymentReference}</div>
                  </div>
                )}
              </div>
            </div>

            <Button 
              label="Return to Main Menu" 
              onClick={() => { setBookingStep(1); setBookingMovie(null); setSelectedShow(null); setSelectedSeats([]); setCreatedBooking(null); setCreatedPayment(null); }} 
              style={{ marginTop: '2.5rem', backgroundColor: '#1f2833', borderColor: '#1f2833', color: '#fff', borderRadius: '24px', padding: '0.6rem 2rem' }}
            />
          </div>
        )}

        {/* ==================== MY BOOKINGS LIST TAB ==================== */}
        {activeTab === 'bookings' && (
          <div style={{ maxWidth: '100%', width: '100%', margin: '0 auto', padding: '0 2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem', color: '#f5f5f7' }}>My Transactions & Bookings</h2>
            
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable 
                value={userBookings} 
                paginator 
                rows={5} 
                responsiveLayout="scroll" 
                className="p-datatable-sm"
                emptyMessage="You have not booked any tickets yet."
              >
                <Column field="bookingId" header="Booking ID" body={bookingIdTemplate} sortable />
                <Column header="Movie" body={(b) => <strong>{showsLookup[b.showId]?.movie?.title || `Show #${b.showId}`}</strong>} />
                <Column header="Theatre" body={(b) => <span>{showsLookup[b.showId]?.screen?.theatre?.theatreName || 'Unknown Theatre'}</span>} />
                <Column header="Showtime" body={(b) => <span style={{ color: '#c5a059' }}>{showsLookup[b.showId]?.showDate || ''} @ {showsLookup[b.showId]?.showTime?.substring(0, 5) || ''}</span>} />
                <Column field="bookingTime" header="Booking Time" body={(b) => <span>{new Date(b.bookingTime).toLocaleString()}</span>} sortable />
                <Column field="seatsBooked" header="Seats Booked" sortable />
                <Column field="totalAmount" header="Total Cost" body={amountTemplate} sortable />
                <Column field="bookingStatus" header="Booking Status" body={statusTemplate} sortable />
                <Column header="Actions" body={actionTemplate} />
              </DataTable>
            </div>
          </div>
        )}

        {/* ==================== CUSTOMER PROFILE SETTINGS TAB ==================== */}
        {activeTab === 'profile' && (
          <div style={{ maxWidth: '600px', width: '100%', margin: '0 auto', padding: '0 2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem', color: '#f5f5f7' }}>Profile Settings</h2>
            
            <div className="glass-panel" style={{ padding: '2.5rem' }}>
              <form onSubmit={handleProfileSubmit} className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>First Name</label>
                    <InputText 
                      value={profileForm.firstName} 
                      onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} 
                      required 
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Last Name</label>
                    <InputText 
                      value={profileForm.lastName} 
                      onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} 
                      required 
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Phone Number</label>
                  <InputText 
                    value={profileForm.phoneNumber} 
                    onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })} 
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Address Line</label>
                  <InputText 
                    value={profileForm.addressLine} 
                    onChange={(e) => setProfileForm({ ...profileForm, addressLine: e.target.value })} 
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>City</label>
                    <InputText 
                      value={profileForm.city} 
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} 
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>State</label>
                    <InputText 
                      value={profileForm.state} 
                      onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })} 
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Pincode</label>
                  <InputText 
                    value={profileForm.pincode} 
                    onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })} 
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Update Password (leave blank to keep current)</label>
                  <InputText 
                    type="password"
                    value={profileForm.password} 
                    onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })} 
                  />
                </div>

                <Button 
                  type="submit" 
                  label="Save Profile Changes" 
                  icon="pi pi-check" 
                  style={{ marginTop: '0.75rem', backgroundColor: '#c5a059', borderColor: '#c5a059', fontWeight: 600, padding: '0.6rem 0' }}
                />
              </form>
            </div>
          </div>
        )}

      </div>

      {/* Booking Details Modal Dialog */}
      <Dialog 
        header="E-Ticket Receipt" 
        visible={detailsDialogVisible} 
        onHide={() => setDetailsDialogVisible(false)}
        style={{ width: '520px' }}
        modal
      >
        {selectedBookingDetails && (() => {
          const show = showsLookup[selectedBookingDetails.showId];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', color: '#f5f5f7', padding: '0.5rem 0' }}>
              
              {/* Premium Ticket Card */}
              <div 
                style={{ 
                  background: 'linear-gradient(135deg, #1f2833 0%, #0b0c10 100%)', 
                  borderRadius: '16px', 
                  border: '1px solid rgba(197, 160, 89, 0.25)', 
                  overflow: 'hidden',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)'
                }}
              >
                {/* Movie Header Banner */}
                <div style={{ background: '#e50914', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '0.5px' }}>CINEMA TICKET</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.2)' }}>
                    {selectedBookingDetails.bookingStatus}
                  </span>
                </div>

                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  {/* Movie Info */}
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Movie</span>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', margin: '0.15rem 0 0 0' }}>
                      {show?.movie?.title || `Show #${selectedBookingDetails.showId}`}
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: '#c5a059' }}>⌛ Duration: {show?.movie?.duration || 120} mins</span>
                  </div>

                  {/* Booking Info Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>Theatre</span>
                      <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{show?.screen?.theatre?.theatreName || 'CineBook Screen'}</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>Screen / Type</span>
                      <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{show?.screen?.screenName || 'Screen 1'} ({show?.screen?.screenType || 'IMAX'})</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>Date & Showtime</span>
                      <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{show?.showDate || 'Today'} @ {show?.showTime?.substring(0, 5) || '00:00'}</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>Seats Allocated</span>
                      <div style={{ fontWeight: 800, color: '#c5a059', fontSize: '1.05rem' }}>
                        {selectedBookingDetails.seatsList || 'General Admission'}
                      </div>
                    </div>
                  </div>

                  {/* Summary Cost Footer */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>Booking Reference</span>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f5f5f7' }}>{selectedBookingDetails.bookingReference || `REF-CB-${selectedBookingDetails.bookingId}`}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: '#8b949e', fontSize: '0.75rem', display: 'block' }}>Paid Amount</span>
                      <strong style={{ fontSize: '1.35rem', color: '#c5a059' }}>₹{selectedBookingDetails.totalAmount.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>

                {/* Simulated Ticket Stub Cutouts */}
                <div style={{ position: 'relative', height: '0px' }}>
                  <div style={{ position: 'absolute', left: '-10px', bottom: '40px', width: '20px', height: '20px', borderRadius: '50%', background: '#1e1e24', borderRight: '1px solid rgba(197, 160, 89, 0.25)' }} />
                  <div style={{ position: 'absolute', right: '-10px', bottom: '40px', width: '20px', height: '20px', borderRadius: '50%', background: '#1e1e24', borderLeft: '1px solid rgba(197, 160, 89, 0.25)' }} />
                </div>
              </div>

              {/* Purchase Metadata */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#8b949e', padding: '0 0.5rem' }}>
                <span>Booking ID: #{selectedBookingDetails.bookingId}</span>
                <span>Purchased on: {new Date(selectedBookingDetails.bookingTime).toLocaleString()}</span>
              </div>
            </div>
          );
        })()}
      </Dialog>
    </div>
  );
};

export default UserDashboardPage;
