import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiStar,
  FiMapPin,
  FiAward,
  FiSearch,
  FiCalendar,
  FiVideo,
  FiUser,
  FiX,
  FiCheckCircle,
} from 'react-icons/fi';
import { format, addDays } from 'date-fns';
import toast from 'react-hot-toast';
import {
  listSpecialties,
  listDoctors,
  getDoctor,
  getDoctorSlots,
  bookDoctor,
} from '@/api/doctors.api';
import Modal from '@/components/common/Modal';
import { getInitials } from '@/utils/formatters';

const labelize = (key) =>
  key
    ? key
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : '';

const DAYS_AHEAD = 14;

const DoctorCard = ({ doctor, onOpen }) => (
  <div className="card hover:shadow-card-hover transition-shadow flex flex-col">
    <div className="flex items-start gap-3">
      <div className="w-14 h-14 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-lg font-bold shrink-0">
        {getInitials(doctor.name)}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-heading font-semibold text-gray-900">
          {doctor.title || 'Dr.'} {doctor.name}
        </h3>
        <p className="text-xs text-gray-500">
          {labelize(doctor.specialty)} · {doctor.yearsExperience} yrs
        </p>
        <p className="text-xs text-gray-500 truncate">
          {doctor.qualifications?.join(', ')}
        </p>
      </div>
      <div className="text-right text-xs shrink-0">
        <div className="flex items-center gap-1 text-amber-500 font-medium">
          <FiStar className="w-3 h-3 fill-current" />
          {doctor.rating}
        </div>
        <p className="text-gray-400">{doctor.reviewCount} reviews</p>
      </div>
    </div>

    <div className="text-xs text-gray-600 mt-3 space-y-1">
      <p className="flex items-center gap-1">
        <FiMapPin className="w-3 h-3 text-gray-400" />
        {doctor.hospital} · {doctor.city}
      </p>
      <p className="flex items-center gap-1 flex-wrap">
        {doctor.modes.map((m) => (
          <span
            key={m}
            className="text-[10px] uppercase tracking-wide bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 flex items-center gap-1"
          >
            {m === 'virtual' ? <FiVideo className="w-3 h-3" /> : <FiUser className="w-3 h-3" />}
            {m}
          </span>
        ))}
      </p>
    </div>

    <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100">
      <p className="text-sm">
        <span className="text-gray-500">From</span>{' '}
        <span className="font-bold text-gray-900">₹{doctor.consultationFee}</span>
      </p>
      <button onClick={() => onOpen(doctor._id)} className="btn btn-primary btn-sm">
        View & Book
      </button>
    </div>
  </div>
);

const BookingPanel = ({ doctor, onBooked }) => {
  const navigate = useNavigate();
  const [date, setDate] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [mode, setMode] = useState(
    doctor.modes.includes('in-person') ? 'in-person' : 'virtual'
  );
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [booking, setBooking] = useState(false);

  const dateOptions = useMemo(
    () =>
      Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(new Date(), i)),
    []
  );

  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    setSelectedSlot(null);
    getDoctorSlots(doctor._id, date.toISOString().slice(0, 10))
      .then((res) => {
        if (active) setSlots(res.data?.slots || []);
      })
      .finally(() => active && setLoadingSlots(false));
    return () => {
      active = false;
    };
  }, [doctor._id, date]);

  const handleConfirm = async () => {
    if (!selectedSlot) {
      toast.error('Pick a time slot');
      return;
    }
    if (!reason.trim()) {
      toast.error('Add a brief reason for the visit');
      return;
    }
    setBooking(true);
    try {
      await bookDoctor(doctor._id, {
        date: date.toISOString().slice(0, 10),
        time: selectedSlot,
        type: mode,
        reason: reason.trim(),
        notes: notes.trim() || undefined,
      });
      toast.success('Appointment booked');
      onBooked();
      navigate('/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not book');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-lg font-bold shrink-0">
          {getInitials(doctor.name)}
        </div>
        <div className="flex-1">
          <h3 className="font-heading font-bold text-gray-900">
            {doctor.title} {doctor.name}
          </h3>
          <p className="text-sm text-gray-600">
            {labelize(doctor.specialty)} · {doctor.hospital}, {doctor.city}
          </p>
          <p className="text-xs text-gray-500">
            {doctor.qualifications?.join(', ')}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-gray-900">₹{doctor.consultationFee}</p>
          <p className="text-xs text-amber-500 font-medium flex items-center justify-end gap-1">
            <FiStar className="w-3 h-3 fill-current" /> {doctor.rating}
          </p>
        </div>
      </div>

      {doctor.bio && <p className="text-sm text-gray-700">{doctor.bio}</p>}

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <FiAward className="w-4 h-4" />
        Speaks {doctor.languages?.join(', ')}
      </div>

      <div>
        <p className="label">Pick a date</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {dateOptions.map((d) => {
            const isActive = d.toDateString() === date.toDateString();
            return (
              <button
                key={d.toISOString()}
                onClick={() => setDate(d)}
                className={`shrink-0 text-center text-xs px-3 py-2 rounded-lg border transition-colors min-w-[64px] ${
                  isActive
                    ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <p>{format(d, 'EEE')}</p>
                <p className="font-bold">{format(d, 'd MMM')}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="label">Available slots</p>
        {loadingSlots ? (
          <p className="text-xs text-gray-500">Loading slots…</p>
        ) : slots.length === 0 ? (
          <p className="text-sm text-gray-500">No slots available on this day.</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {slots.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSlot(s)}
                className={`text-xs px-2 py-2 rounded-lg border transition-colors ${
                  selectedSlot === s
                    ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="label">Mode</p>
        <div className="flex gap-2">
          {doctor.modes.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`text-xs px-3 py-1.5 rounded-full border flex items-center gap-1 capitalize transition-colors ${
                mode === m
                  ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {m === 'virtual' ? <FiVideo className="w-3 h-3" /> : <FiUser className="w-3 h-3" />}
              {m}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Reason for visit *</label>
        <input
          type="text"
          className="input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g., Follow-up for BP, persistent cough, annual review"
        />
      </div>

      <div>
        <label className="label">Notes (optional)</label>
        <textarea
          className="input"
          rows="2"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button
          onClick={onBooked}
          disabled={booking}
          className="btn btn-outline"
        >
          <FiX className="w-4 h-4 mr-1" /> Close
        </button>
        <button
          onClick={handleConfirm}
          disabled={booking || !selectedSlot}
          className="btn btn-primary"
        >
          <FiCheckCircle className="w-4 h-4 mr-1" />
          {booking ? 'Booking…' : `Confirm · ${selectedSlot || 'pick a slot'}`}
        </button>
      </div>
    </div>
  );
};

const Doctors = () => {
  const [specialties, setSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    specialty: '',
    city: '',
    mode: '',
    search: '',
  });
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    listSpecialties().then((r) => setSpecialties(r.data || []));
  }, []);

  useEffect(() => {
    const params = {};
    if (filters.specialty) params.specialty = filters.specialty;
    if (filters.city) params.city = filters.city;
    if (filters.mode) params.mode = filters.mode;
    if (filters.search) params.search = filters.search;
    setLoading(true);
    listDoctors({ ...params, limit: 50 })
      .then((r) => setDoctors(r.data || []))
      .finally(() => setLoading(false));
  }, [filters]);

  const cities = useMemo(
    () => Array.from(new Set(doctors.map((d) => d.city))).sort(),
    [doctors]
  );

  const handleOpenDoctor = async (id) => {
    try {
      const r = await getDoctor(id);
      setSelectedDoctor(r.data);
    } catch {
      toast.error('Could not load doctor');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-gray-900">
          Find a doctor
        </h1>
        <p className="text-gray-600 mt-1">
          Browse specialists, see real availability, and book — your booking
          appears on the active profile's appointment list.
        </p>
      </div>

      <div className="card space-y-3">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Search by name, hospital, or city"
            value={filters.search}
            onChange={(e) =>
              setFilters((p) => ({ ...p, search: e.target.value }))
            }
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilters((p) => ({ ...p, specialty: '' }))}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              !filters.specialty
                ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                : 'border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            All specialties
          </button>
          {specialties.map((s) => (
            <button
              key={s}
              onClick={() => setFilters((p) => ({ ...p, specialty: s }))}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                filters.specialty === s
                  ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {labelize(s)}
            </button>
          ))}
        </div>

        <div className="flex gap-3 flex-wrap">
          <select
            className="input max-w-[200px]"
            value={filters.city}
            onChange={(e) =>
              setFilters((p) => ({ ...p, city: e.target.value }))
            }
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className="input max-w-[160px]"
            value={filters.mode}
            onChange={(e) =>
              setFilters((p) => ({ ...p, mode: e.target.value }))
            }
          >
            <option value="">All modes</option>
            <option value="virtual">Virtual</option>
            <option value="in-person">In-person</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading doctors…</p>
      ) : doctors.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500">No doctors match those filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((d) => (
            <DoctorCard key={d._id} doctor={d} onOpen={handleOpenDoctor} />
          ))}
        </div>
      )}

      <Modal
        isOpen={!!selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
        title="Book appointment"
        size="lg"
      >
        {selectedDoctor && (
          <BookingPanel
            doctor={selectedDoctor}
            onBooked={() => setSelectedDoctor(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default Doctors;
