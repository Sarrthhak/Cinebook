import { useState, useEffect, useRef } from 'react';
import { 
  Film, Search, Building, Monitor, Ticket, IndianRupee
} from 'lucide-react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Calendar as PrimeCalendar } from 'primereact/calendar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Toast } from 'primereact/toast';

import { useAppSelector } from '../../store/hooks';
import { movieService } from '../../api/movieService';
import { bookingService } from '../../api/bookingService';
import { userService } from '../../api/userService';
import { paymentService } from '../../api/paymentService';

export const AdminDashboardPage = () => {
  const { user, activeTab } = useAppSelector((state) => state.auth);
  const toast = useRef<Toast>(null);

  // Lists
  const [moviesList, setMoviesList] = useState<any[]>([]);
  const [theatresList, setTheatresList] = useState<any[]>([]);
  const [screensList, setScreensList] = useState<any[]>([]);
  const [showsList, setShowsList] = useState<any[]>([]);
  const [bookingsList, setBookingsList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Search & Filter
  const [moviesSearch, setMoviesSearch] = useState('');
  const [theatresSearch, setTheatresSearch] = useState('');
  const [screensSearch, setScreensSearch] = useState('');
  const [showsSearch, setShowsSearch] = useState('');
  const [bookingsSearch, setBookingsSearch] = useState('');
  const [usersSearch, setUsersSearch] = useState('');
  const [paymentsSearch, setPaymentsSearch] = useState('');

  // Dialog & Form States
  const [formDialogVisible, setFormDialogVisible] = useState(false);
  const [formType, setFormType] = useState<'movie' | 'theatre' | 'screen' | 'show'>('movie');
  const [editRecordId, setEditRecordId] = useState<number | null>(null);

  // Form Fields
  const [movieForm, setMovieForm] = useState({
    title: '',
    description: '',
    genre: 'Action',
    language: 'English',
    duration: 120,
    certificate: 'U/A',
    releaseDate: '',
    posterUrl: '',
    isActive: true
  });

  const [theatreForm, setTheatreForm] = useState({
    theatreName: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    totalScreens: 4,
    isActive: true
  });

  const [screenForm, setScreenForm] = useState({
    screenName: '',
    capacity: 100,
    screenType: 'IMAX',
    theatreId: null as any,
    isActive: true
  });

  const [showForm, setShowForm] = useState({
    movieId: null as any,
    screenId: null as any,
    showDate: null as any,
    showTime: '',
    ticketPrice: 15.0
  });

  const fetchAllAdminData = async () => {
    setLoadingData(true);
    try {
      const [movRes, theRes, scrRes, shoRes, bkgRes, usrRes, payRes] = await Promise.all([
        movieService.getAllMovies().catch(() => ({ data: [] })),
        movieService.getAllTheatres().catch(() => ({ data: [] })),
        movieService.getAllScreens().catch(() => ({ data: [] })),
        movieService.getAllShows().catch(() => ({ data: [] })),
        bookingService.getAllBookings().catch(() => ({ data: [] })),
        userService.getAllUsers().catch(() => ({ data: [] })),
        paymentService.getAllPayments().catch(() => ({ data: [] }))
      ]);
      setMoviesList(movRes.data);
      setTheatresList(theRes.data);
      setScreensList(scrRes.data);
      setShowsList(shoRes.data);
      setBookingsList(bkgRes.data);
      setUsersList(usrRes.data);
      setPaymentsList(payRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  const handleDeleteRecord = async (type: 'movie' | 'theatre' | 'screen' | 'show', id: number) => {
    try {
      if (type === 'movie') {
        await movieService.deleteMovie(id);
      } else if (type === 'theatre') {
        await movieService.deleteTheatre(id);
      } else if (type === 'screen') {
        await movieService.deleteScreen(id);
      } else if (type === 'show') {
        await movieService.deleteShow(id);
      }
      toast.current?.show({ severity: 'success', summary: 'Deleted', detail: `${type.toUpperCase()} removed successfully.` });
      fetchAllAdminData();
    } catch (err: any) {
      const msg = err.response?.data?.errorMessage || 'Deletion failed';
      toast.current?.show({ severity: 'error', summary: 'Error', detail: msg });
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    try {
      await bookingService.cancelBooking(bookingId);
      toast.current?.show({ severity: 'success', summary: 'Cancelled', detail: 'Booking cancelled.' });
      fetchAllAdminData();
    } catch (err: any) {
      const msg = err.response?.data?.errorMessage || 'Cancellation failed';
      toast.current?.show({ severity: 'error', summary: 'Error', detail: msg });
    }
  };

  const handleDeactivateUser = async (userRecord: any) => {
    if (userRecord.id === user?.id) {
      toast.current?.show({ severity: 'warn', summary: 'Action Denied', detail: 'You cannot deactivate your own account.' });
      return;
    }
    try {
      const updatedUser = {
        ...userRecord,
        isActive: !userRecord.isActive
      };
      await userService.updateUser(userRecord.id, updatedUser);
      toast.current?.show({ severity: 'success', summary: 'User Status Updated', detail: 'User activity toggled.' });
      fetchAllAdminData();
    } catch (err: any) {
      const msg = err.response?.data?.errorMessage || 'Action failed';
      toast.current?.show({ severity: 'error', summary: 'Error', detail: msg });
    }
  };

  const openAddForm = (type: 'movie' | 'theatre' | 'screen' | 'show') => {
    setFormType(type);
    setEditRecordId(null);
    if (type === 'movie') {
      setMovieForm({
        title: '',
        description: '',
        genre: 'Action',
        language: 'English',
        duration: 120,
        certificate: 'U/A',
        releaseDate: new Date().toLocaleDateString('sv-SE'),
        posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=400',
        isActive: true
      });
    } else if (type === 'theatre') {
      setTheatreForm({
        theatreName: '',
        address: '',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '',
        totalScreens: 4,
        isActive: true
      });
    } else if (type === 'screen') {
      setScreenForm({
        screenName: '',
        capacity: 100,
        screenType: 'IMAX',
        theatreId: theatresList[0]?.theatreId || null,
        isActive: true
      });
    } else if (type === 'show') {
      setShowForm({
        movieId: moviesList[0]?.movieId || null,
        screenId: screensList[0]?.screenId || null,
        showDate: new Date(),
        showTime: '10:00',
        ticketPrice: 15.0
      });
    }
    setFormDialogVisible(true);
  };

  const openEditForm = (type: 'movie' | 'theatre' | 'screen' | 'show', record: any) => {
    setFormType(type);
    if (type === 'movie') {
      setEditRecordId(record.movieId);
      setMovieForm({
        title: record.title,
        description: record.description,
        genre: record.genre,
        language: record.language,
        duration: record.duration,
        certificate: record.certificate,
        releaseDate: record.releaseDate,
        posterUrl: record.posterUrl,
        isActive: record.isActive !== false
      });
    } else if (type === 'theatre') {
      setEditRecordId(record.theatreId);
      setTheatreForm({
        theatreName: record.theatreName,
        address: record.address,
        city: record.city,
        state: record.state,
        pincode: record.pincode?.toString() || '',
        totalScreens: record.totalScreens,
        isActive: record.isActive !== false
      });
    } else if (type === 'screen') {
      setEditRecordId(record.screenId);
      setScreenForm({
        screenName: record.screenName,
        capacity: record.capacity,
        screenType: record.screenType,
        theatreId: record.theatre?.theatreId || record.theatreId,
        isActive: record.isActive !== false
      });
    } else if (type === 'show') {
      setEditRecordId(record.showId);
      setShowForm({
        movieId: record.movie?.movieId || record.movieId,
        screenId: record.screen?.screenId || record.screenId,
        showDate: new Date(record.showDate),
        showTime: record.showTime?.substring(0, 5) || '',
        ticketPrice: record.ticketPrice
      });
    }
    setFormDialogVisible(true);
  };

  const handleAdminFormSubmit = async () => {
    try {
      if (formType === 'movie') {
        const payload = {
          ...movieForm,
          duration: movieForm.duration ? parseInt(movieForm.duration.toString(), 10) : 120
        };
        if (editRecordId) {
          await movieService.updateMovie(editRecordId, payload);
          toast.current?.show({ severity: 'success', summary: 'Updated', detail: 'Movie details updated.' });
        } else {
          await movieService.createMovie(payload);
          toast.current?.show({ severity: 'success', summary: 'Added', detail: 'New movie added successfully.' });
        }
      } else if (formType === 'theatre') {
        const payload = {
          ...theatreForm,
          pincode: theatreForm.pincode ? parseInt(theatreForm.pincode.toString(), 10) : null,
          totalScreens: theatreForm.totalScreens ? parseInt(theatreForm.totalScreens.toString(), 10) : 4
        };
        if (editRecordId) {
          await movieService.updateTheatre(editRecordId, payload);
          toast.current?.show({ severity: 'success', summary: 'Updated', detail: 'Theatre details updated.' });
        } else {
          await movieService.createTheatre(payload);
          toast.current?.show({ severity: 'success', summary: 'Added', detail: 'New theatre registered.' });
        }
      } else if (formType === 'screen') {
        const payload = {
          ...screenForm,
          capacity: screenForm.capacity ? parseInt(screenForm.capacity.toString(), 10) : 100,
          theatreId: screenForm.theatreId ? parseInt(screenForm.theatreId.toString(), 10) : null
        };
        if (editRecordId) {
          await movieService.updateScreen(editRecordId, payload);
          toast.current?.show({ severity: 'success', summary: 'Updated', detail: 'Screen configurations updated.' });
        } else {
          await movieService.createScreen(payload);
          toast.current?.show({ severity: 'success', summary: 'Added', detail: 'New screen added.' });
        }
      } else if (formType === 'show') {
        const d = showForm.showDate instanceof Date ? showForm.showDate : new Date(showForm.showDate);
        const formattedDate = d.toLocaleDateString('sv-SE');
        
        let timeWithSeconds = showForm.showTime;
        if (timeWithSeconds && timeWithSeconds.length === 5) {
          timeWithSeconds = timeWithSeconds + ":00";
        }

        const payload = {
          movieId: showForm.movieId ? parseInt(showForm.movieId.toString(), 10) : null,
          screenId: showForm.screenId ? parseInt(showForm.screenId.toString(), 10) : null,
          showDate: formattedDate,
          showTime: timeWithSeconds,
          ticketPrice: showForm.ticketPrice ? parseFloat(showForm.ticketPrice.toString()) : 15.0
        };

        if (editRecordId) {
          await movieService.updateShow(editRecordId, payload);
          toast.current?.show({ severity: 'success', summary: 'Updated', detail: 'Show scheduled updated.' });
        } else {
          await movieService.createShow(payload);
          toast.current?.show({ severity: 'success', summary: 'Scheduled', detail: 'New show scheduled successfully.' });
        }
      }
      setFormDialogVisible(false);
      fetchAllAdminData();
    } catch (err: any) {
      const msg = err.response?.data?.errorMessage || 'Action failed';
      toast.current?.show({ severity: 'error', summary: 'Operation Failed', detail: msg });
    }
  };

  // DataTable custom templates
  const activeBadgeTemplate = (rowData: any) => {
    const isAct = rowData.isActive !== false;
    return (
      <span style={{ 
        padding: '0.25rem 0.5rem', 
        borderRadius: '12px', 
        fontSize: '0.75rem', 
        fontWeight: 700,
        backgroundColor: isAct ? 'rgba(46, 196, 182, 0.12)' : 'rgba(229, 9, 20, 0.12)',
        color: isAct ? '#2ec4b6' : '#e50914',
        border: isAct ? '1px solid rgba(46, 196, 182, 0.2)' : '1px solid rgba(229, 9, 20, 0.2)'
      }}>
        {isAct ? 'Active' : 'Inactive'}
      </span>
    );
  };

  const actionCrudTemplate = (type: 'movie' | 'theatre' | 'screen' | 'show', rowData: any) => {
    let id = null;
    if (type === 'movie') id = rowData.movieId;
    else if (type === 'theatre') id = rowData.theatreId;
    else if (type === 'screen') id = rowData.screenId;
    else if (type === 'show') id = rowData.showId;
    return (
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button icon="pi pi-pencil" onClick={() => openEditForm(type, rowData)} className="p-button-text p-button-sm" style={{ color: '#c5a059' }} />
        <Button icon="pi pi-trash" onClick={() => handleDeleteRecord(type, id)} className="p-button-danger p-button-text p-button-sm" />
      </div>
    );
  };

  const actionUserTemplate = (rowData: any) => {
    const isSelf = rowData.id === user?.id;
    return (
      <Button 
        label={isSelf ? "Self (Logged In)" : (rowData.isActive ? "Deactivate" : "Activate")} 
        icon={rowData.isActive ? "pi pi-user-minus" : "pi pi-user-plus"} 
        disabled={isSelf}
        onClick={() => handleDeactivateUser(rowData)} 
        className={rowData.isActive ? "p-button-danger p-button-text p-button-sm" : "p-button-success p-button-text p-button-sm"}
        style={{ fontSize: '0.8rem' }}
      />
    );
  };

  const searchedMovies = moviesList.filter(m => (m.title || '').toLowerCase().includes(moviesSearch.toLowerCase()));
  const searchedTheatres = theatresList.filter(t => (t.theatreName || '').toLowerCase().includes(theatresSearch.toLowerCase()) || (t.city || '').toLowerCase().includes(theatresSearch.toLowerCase()));
  const searchedScreens = screensList.filter(s => (s.screenName || '').toLowerCase().includes(screensSearch.toLowerCase()) || (s.theatre?.theatreName || '').toLowerCase().includes(screensSearch.toLowerCase()));
  const searchedShows = showsList.filter(s => (s.movie?.title || '').toLowerCase().includes(showsSearch.toLowerCase()) || (s.screen?.screenName || '').toLowerCase().includes(showsSearch.toLowerCase()));
  const searchedBookings = bookingsList.filter(b => (b.bookingReference || '').toLowerCase().includes(bookingsSearch.toLowerCase()));
  const searchedUsers = usersList.filter(u => (u.email || '').toLowerCase().includes(usersSearch.toLowerCase()) || (u.firstName || '').toLowerCase().includes(usersSearch.toLowerCase()));
  const searchedPayments = paymentsList.filter(p => (p.cardholderName || '').toLowerCase().includes(paymentsSearch.toLowerCase()) || (p.paymentId || '').toString().includes(paymentsSearch) || (p.bookingId || '').toString().includes(paymentsSearch));

  // Stats calculation
  const totalRev = bookingsList.reduce((acc, curr) => acc + (curr.bookingStatus === 'BOOKED' ? curr.totalAmount : 0), 0);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#0b0c10' }}>
      <Toast ref={toast} />



      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem', padding: '2rem 0' }}>
        
        {/* ==================== TAB: STATS DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#f5f5f7' }}>CineBook System Health & Status</h2>
            
            {/* Stats widgets */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem' }}>
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ background: 'rgba(229, 9, 20, 0.1)', padding: '1rem', borderRadius: '12px' }}><Film size={28} style={{ color: '#e50914' }} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600 }}>Active Movies</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>{moviesList.length}</div>
                </div>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ background: 'rgba(197, 160, 89, 0.1)', padding: '1rem', borderRadius: '12px' }}><Building size={28} style={{ color: '#c5a059' }} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600 }}>Active Theatres</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>{theatresList.length}</div>
                </div>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ background: 'rgba(46, 196, 182, 0.1)', padding: '1rem', borderRadius: '12px' }}><Monitor size={28} style={{ color: '#2ec4b6' }} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600 }}>Total Screens</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>{screensList.length}</div>
                </div>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ background: 'rgba(139, 148, 158, 0.1)', padding: '1rem', borderRadius: '12px' }}><Ticket size={28} style={{ color: '#8b949e' }} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600 }}>Total Sales</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>{bookingsList.length}</div>
                </div>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ background: 'rgba(46, 196, 182, 0.12)', padding: '1rem', borderRadius: '12px' }}><IndianRupee size={28} style={{ color: '#2ec4b6' }} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600 }}>Total Revenue</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2ec4b6' }}>₹{totalRev.toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: MOVIES MANAGEMENT ==================== */}
        {activeTab === 'movies' && (
          <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '320px' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }} />
                <InputText value={moviesSearch} onChange={(e) => setMoviesSearch(e.target.value)} placeholder="Filter movie titles..." style={{ width: '100%', paddingLeft: '2.5rem', borderRadius: '20px', backgroundColor: '#1f2833', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', height: '38px' }} />
              </div>
              <Button label="Add New Movie" icon="pi pi-plus" onClick={() => openAddForm('movie')} style={{ backgroundColor: '#e50914', borderColor: '#e50914', borderRadius: '24px', padding: '0.5rem 1.25rem', fontWeight: 600 }} />
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable value={searchedMovies} paginator rows={5} loading={loadingData} responsiveLayout="scroll" className="p-datatable-sm">
                <Column field="movieId" header="ID" sortable style={{ width: '80px' }} />
                <Column field="title" header="Title" sortable style={{ fontWeight: 600 }} />
                <Column field="genre" header="Genre" sortable />
                <Column field="language" header="Language" sortable />
                <Column field="duration" header="Duration (Mins)" sortable />
                <Column field="certificate" header="Cert" sortable />
                <Column field="releaseDate" header="Release Date" sortable />
                <Column field="isActive" header="Status" body={activeBadgeTemplate} sortable />
                <Column header="Actions" body={(r) => actionCrudTemplate('movie', r)} />
              </DataTable>
            </div>
          </div>
        )}

        {/* ==================== TAB: THEATRES MANAGEMENT ==================== */}
        {activeTab === 'theatres' && (
          <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '320px' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }} />
                <InputText value={theatresSearch} onChange={(e) => setTheatresSearch(e.target.value)} placeholder="Filter theatres or cities..." style={{ width: '100%', paddingLeft: '2.5rem', borderRadius: '20px', backgroundColor: '#1f2833', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', height: '38px' }} />
              </div>
              <Button label="Register Theatre" icon="pi pi-plus" onClick={() => openAddForm('theatre')} style={{ backgroundColor: '#e50914', borderColor: '#e50914', borderRadius: '24px', padding: '0.5rem 1.25rem', fontWeight: 600 }} />
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable value={searchedTheatres} paginator rows={5} loading={loadingData} responsiveLayout="scroll" className="p-datatable-sm">
                <Column field="theatreId" header="ID" sortable style={{ width: '80px' }} />
                <Column field="theatreName" header="Theatre Name" sortable style={{ fontWeight: 600 }} />
                <Column field="address" header="Address" sortable />
                <Column field="city" header="City" sortable />
                <Column field="state" header="State" sortable />
                <Column field="pincode" header="Pincode" sortable />
                <Column field="totalScreens" header="Screens" sortable />
                <Column field="isActive" header="Status" body={activeBadgeTemplate} sortable />
                <Column header="Actions" body={(r) => actionCrudTemplate('theatre', r)} />
              </DataTable>
            </div>
          </div>
        )}

        {/* ==================== TAB: SCREENS MANAGEMENT ==================== */}
        {activeTab === 'screens' && (
          <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '320px' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }} />
                <InputText value={screensSearch} onChange={(e) => setScreensSearch(e.target.value)} placeholder="Filter screen name..." style={{ width: '100%', paddingLeft: '2.5rem', borderRadius: '20px', backgroundColor: '#1f2833', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', height: '38px' }} />
              </div>
              <Button label="Add Screen Layout" icon="pi pi-plus" onClick={() => openAddForm('screen')} style={{ backgroundColor: '#e50914', borderColor: '#e50914', borderRadius: '24px', padding: '0.5rem 1.25rem', fontWeight: 600 }} />
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable value={searchedScreens} paginator rows={5} loading={loadingData} responsiveLayout="scroll" className="p-datatable-sm">
                <Column field="screenId" header="ID" sortable style={{ width: '80px' }} />
                <Column field="screenName" header="Screen Name" sortable style={{ fontWeight: 600 }} />
                <Column field="theatre.theatreName" header="Theatre Parent" sortable />
                <Column field="capacity" header="Capacity" sortable />
                <Column field="screenType" header="Layout Type" sortable />
                <Column field="isActive" header="Status" body={activeBadgeTemplate} sortable />
                <Column header="Actions" body={(r) => actionCrudTemplate('screen', r)} />
              </DataTable>
            </div>
          </div>
        )}

        {/* ==================== TAB: SHOWS MANAGEMENT ==================== */}
        {activeTab === 'shows' && (
          <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '320px' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }} />
                <InputText value={showsSearch} onChange={(e) => setShowsSearch(e.target.value)} placeholder="Filter movies/screens..." style={{ width: '100%', paddingLeft: '2.5rem', borderRadius: '20px', backgroundColor: '#1f2833', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', height: '38px' }} />
              </div>
              <Button label="Schedule Showtime" icon="pi pi-plus" onClick={() => openAddForm('show')} style={{ backgroundColor: '#e50914', borderColor: '#e50914', borderRadius: '24px', padding: '0.5rem 1.25rem', fontWeight: 600 }} />
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable value={searchedShows} paginator rows={5} loading={loadingData} responsiveLayout="scroll" className="p-datatable-sm">
                <Column field="showId" header="ID" sortable style={{ width: '80px' }} />
                <Column field="movie.title" header="Movie Title" sortable style={{ fontWeight: 600 }} />
                <Column field="screen.theatre.theatreName" header="Theatre Location" sortable />
                <Column field="screen.screenName" header="Screen Assign" sortable />
                <Column field="showDate" header="Show Date" sortable />
                <Column field="showTime" header="Start Time" body={(s) => <span>{s.showTime?.substring(0, 5)}</span>} sortable />
                <Column field="ticketPrice" header="Price (₹)" body={(s) => <span style={{ color: '#c5a059', fontWeight: 600 }}>₹{s.ticketPrice?.toFixed(2)}</span>} sortable />
                <Column field="isActive" header="Status" body={activeBadgeTemplate} sortable />
                <Column header="Actions" body={(r) => actionCrudTemplate('show', r)} />
              </DataTable>
            </div>
          </div>
        )}

        {/* ==================== TAB: BOOKINGS MANAGEMENT ==================== */}
        {activeTab === 'bookings' && (
          <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '320px' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }} />
                <InputText value={bookingsSearch} onChange={(e) => setBookingsSearch(e.target.value)} placeholder="Filter booking references..." style={{ width: '100%', paddingLeft: '2.5rem', borderRadius: '20px', backgroundColor: '#1f2833', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', height: '38px' }} />
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable value={searchedBookings} paginator rows={5} loading={loadingData} responsiveLayout="scroll" className="p-datatable-sm">
                <Column field="bookingId" header="ID" sortable style={{ width: '80px' }} />
                <Column field="bookingReference" header="Reference" sortable style={{ fontWeight: 600 }} />
                <Column field="userId" header="User ID" sortable />
                <Column field="showId" header="Show ID" sortable />
                <Column field="seatsBooked" header="Seats" sortable />
                <Column field="totalAmount" header="Cost" body={(b) => <span style={{ color: '#c5a059', fontWeight: 600 }}>₹{b.totalAmount?.toFixed(2)}</span>} sortable />
                <Column field="bookingStatus" header="Status" body={(b) => {
                  const isBooked = b.bookingStatus === 'BOOKED';
                  return (
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '12px', 
                      fontSize: '0.75rem', 
                      fontWeight: 700,
                      backgroundColor: isBooked ? 'rgba(46, 196, 182, 0.12)' : 'rgba(229, 9, 20, 0.12)',
                      color: isBooked ? '#2ec4b6' : '#e50914',
                      border: isBooked ? '1px solid rgba(46, 196, 182, 0.2)' : '1px solid rgba(229, 9, 20, 0.2)'
                    }}>{b.bookingStatus}</span>
                  );
                }} sortable />
                <Column header="Actions" body={(b) => (
                  b.bookingStatus === 'BOOKED' ? (
                    <Button label="Cancel" icon="pi pi-trash" onClick={() => handleCancelBooking(b.bookingId)} className="p-button-danger p-button-text p-button-sm" />
                  ) : <span>Cancelled</span>
                )} />
              </DataTable>
            </div>
          </div>
        )}

        {/* ==================== TAB: USERS MANAGEMENT ==================== */}
        {activeTab === 'users' && (
          <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '320px' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }} />
                <InputText value={usersSearch} onChange={(e) => setUsersSearch(e.target.value)} placeholder="Filter emails or names..." style={{ width: '100%', paddingLeft: '2.5rem', borderRadius: '20px', backgroundColor: '#1f2833', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', height: '38px' }} />
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable value={searchedUsers} paginator rows={5} loading={loadingData} responsiveLayout="scroll" className="p-datatable-sm">
                <Column field="id" header="User ID" sortable />
                <Column field="firstName" header="First Name" sortable />
                <Column field="lastName" header="Last Name" sortable />
                <Column field="email" header="Email" sortable style={{ fontWeight: 600 }} />
                <Column field="phoneNumber" header="Phone" sortable />
                <Column field="gender" header="Gender" sortable />
                <Column field="role" header="Role" body={(r) => <strong style={{ color: r.role === 'ADMIN' ? '#e50914' : '#8b949e' }}>{r.role}</strong>} sortable />
                <Column field="isActive" header="Status" body={activeBadgeTemplate} sortable />
                <Column header="Actions" body={actionUserTemplate} />
              </DataTable>
            </div>
          </div>
        )}

        {/* ==================== TAB: PAYMENTS LOG ==================== */}
        {activeTab === 'payments' && (
          <div style={{ maxWidth: '100%', width: '100%', margin: '0 auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#f5f5f7', margin: 0 }}>Payment Transactions Log</h2>
                <span style={{ fontSize: '0.85rem', color: '#8b949e' }}>Audit trail of all financial gateway logs and idempotency executions.</span>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#8b949e' }}>Search:</span>
                <InputText 
                  value={paymentsSearch} 
                  onChange={(e) => setPaymentsSearch(e.target.value)} 
                  placeholder="Search Cardholder..." 
                  style={{ width: '200px', backgroundColor: '#1f2833', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', color: '#fff', height: '36px', fontSize: '0.85rem', paddingLeft: '1rem' }}
                />
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <DataTable value={searchedPayments} paginator rows={8} loading={loadingData} responsiveLayout="scroll" className="p-datatable-sm">
                <Column field="paymentId" header="Txn ID" sortable style={{ fontWeight: 600, width: '100px' }} />
                <Column field="bookingId" header="Booking ID" sortable style={{ width: '120px' }} />
                <Column field="amount" header="Amount" body={(p) => <span style={{ color: '#c5a059', fontWeight: 700 }}>₹{p.amount?.toFixed(2)}</span>} sortable />
                <Column field="paymentMethod" header="Method" sortable />
                {/* <Column field="cardholderName" header="Cardholder" sortable /> */}
                <Column field="paymentStatus" header="Status" body={(p) => {
                  const isSuccess = p.paymentStatus === 'SUCCESS';
                  return (
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '12px', 
                      fontSize: '0.75rem', 
                      fontWeight: 700,
                      backgroundColor: isSuccess ? 'rgba(46, 196, 182, 0.12)' : 'rgba(229, 9, 20, 0.12)',
                      color: isSuccess ? '#2ec4b6' : '#e50914',
                      border: isSuccess ? '1px solid rgba(46, 196, 182, 0.2)' : '1px solid rgba(229, 9, 20, 0.2)'
                    }}>{p.paymentStatus}</span>
                  );
                }} sortable />
                <Column field="transactionTime" header="Transaction Timestamp" body={(p) => <span>{new Date(p.transactionTime).toLocaleString()}</span>} sortable />
                <Column field="idempotencyKey" header="Idempotency Key" sortable style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#8b949e' }} />
              </DataTable>
            </div>
          </div>
        )}

      </div>

      {/* ==================== FORM SUBMIT DIALOGS ==================== */}
      <Dialog 
        header={editRecordId ? `Edit ${formType.toUpperCase()}` : `Add New ${formType.toUpperCase()}`}
        visible={formDialogVisible} 
        style={{ width: '480px' }} 
        modal 
        onHide={() => setFormDialogVisible(false)}
      >
        <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingTop: '0.5rem', color: '#f5f5f7' }}>
          
          {/* Movie Form Fields */}
          {formType === 'movie' && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Movie Title</label>
                <InputText value={movieForm.title} onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })} placeholder="Enter movie title" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Genre</label>
                  <InputText value={movieForm.genre} onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })} placeholder="e.g. Sci-Fi" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Language</label>
                  <InputText value={movieForm.language} onChange={(e) => setMovieForm({ ...movieForm, language: e.target.value })} placeholder="English" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Duration (Minutes)</label>
                  <InputNumber value={movieForm.duration} onValueChange={(e) => setMovieForm({ ...movieForm, duration: e.value || 120 })} min={1} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Certificate</label>
                  <InputText value={movieForm.certificate} onChange={(e) => setMovieForm({ ...movieForm, certificate: e.target.value })} placeholder="U/A" />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Release Date (YYYY-MM-DD)</label>
                <InputText value={movieForm.releaseDate} onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })} placeholder="YYYY-MM-DD" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Poster URL</label>
                <InputText value={movieForm.posterUrl} onChange={(e) => setMovieForm({ ...movieForm, posterUrl: e.target.value })} placeholder="https://unsplash..." />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Description</label>
                <InputTextarea value={movieForm.description} onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })} rows={3} placeholder="Enter synopsis..." />
              </div>
            </>
          )}

          {/* Theatre Form Fields */}
          {formType === 'theatre' && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Theatre Name</label>
                <InputText value={theatreForm.theatreName} onChange={(e) => setTheatreForm({ ...theatreForm, theatreName: e.target.value })} placeholder="PVR Cinema" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Street Address</label>
                <InputText value={theatreForm.address} onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })} placeholder="123 Shopping Mall Rd" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>City</label>
                  <InputText value={theatreForm.city} onChange={(e) => setTheatreForm({ ...theatreForm, city: e.target.value })} placeholder="Delhi" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>State</label>
                  <InputText value={theatreForm.state} onChange={(e) => setTheatreForm({ ...theatreForm, state: e.target.value })} placeholder="Delhi" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Pincode (6-digit)</label>
                  <InputText value={theatreForm.pincode} onChange={(e) => setTheatreForm({ ...theatreForm, pincode: e.target.value })} placeholder="110001" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Total Screens</label>
                  <InputNumber value={theatreForm.totalScreens} onValueChange={(e) => setTheatreForm({ ...theatreForm, totalScreens: e.value || 4 })} min={1} />
                </div>
              </div>
            </>
          )}

          {/* Screen Form Fields */}
          {formType === 'screen' && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Screen Name</label>
                <InputText value={screenForm.screenName} onChange={(e) => setScreenForm({ ...screenForm, screenName: e.target.value })} placeholder="Screen 1" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Capacity</label>
                  <InputNumber value={screenForm.capacity} onValueChange={(e) => setScreenForm({ ...screenForm, capacity: e.value || 100 })} min={20} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Screen Type</label>
                  <InputText value={screenForm.screenType} onChange={(e) => setScreenForm({ ...screenForm, screenType: e.target.value })} placeholder="IMAX" />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Theatre Location</label>
                <Dropdown 
                  value={screenForm.theatreId} 
                  options={theatresList.map(t => ({ label: t.theatreName, value: t.theatreId }))} 
                  onChange={(e) => setScreenForm({ ...screenForm, theatreId: e.value })} 
                  placeholder="Select theatre" 
                />
              </div>
            </>
          )}

          {/* Show Form Fields */}
          {formType === 'show' && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Select Movie</label>
                <Dropdown 
                  value={showForm.movieId} 
                  options={moviesList.map(m => ({ label: m.title, value: m.movieId }))} 
                  onChange={(e) => setShowForm({ ...showForm, movieId: e.value })} 
                  placeholder="Select movie" 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Select Screen</label>
                <Dropdown 
                  value={showForm.screenId} 
                  options={screensList.map(s => ({ label: `${s.screenName} (${s.theatre?.theatreName || 'No Location'})`, value: s.screenId }))} 
                  onChange={(e) => setShowForm({ ...showForm, screenId: e.value })} 
                  placeholder="Select screen layout" 
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Show Date</label>
                  <PrimeCalendar value={showForm.showDate} onChange={(e) => setShowForm({ ...showForm, showDate: e.value })} dateFormat="yy-mm-dd" showIcon />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Start Time (HH:MM)</label>
                  <InputText value={showForm.showTime} onChange={(e) => setShowForm({ ...showForm, showTime: e.target.value })} placeholder="18:30" />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Ticket Price (₹)</label>
                <InputNumber value={showForm.ticketPrice} onValueChange={(e) => setShowForm({ ...showForm, ticketPrice: e.value || 15.0 })} min={1} mode="currency" currency="INR" locale="en-IN" />
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <Button label="Cancel" onClick={() => setFormDialogVisible(false)} className="p-button-text p-button-secondary" style={{ color: '#8b949e' }} />
            <Button label="Submit Record" onClick={handleAdminFormSubmit} style={{ backgroundColor: '#c5a059', borderColor: '#c5a059', fontWeight: 600 }} />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default AdminDashboardPage;
