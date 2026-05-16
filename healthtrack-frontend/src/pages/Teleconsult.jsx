import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiVideo,
  FiClock,
  FiUser,
  FiAlertTriangle,
  FiMaximize2,
  FiCopy,
} from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { getTeleconsultInfo } from '@/api/appointments.api';

const Teleconsult = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [joined, setJoined] = useState(false);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getTeleconsultInfo(id);
      setInfo(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load consultation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [id]);

  // While the user is still on the prejoin screen, tick the countdown each
  // minute so the "Join call" button auto-unlocks at the right moment.
  useEffect(() => {
    if (!info || info.canJoin || joined) return;
    const ms = new Date(info.joinOpensAt).getTime() - Date.now();
    if (ms <= 0) {
      refresh();
      return;
    }
    const t = setTimeout(refresh, Math.min(ms + 1000, 60_000));
    return () => clearTimeout(t);
  }, [info, joined]);

  // Build the Jitsi URL with prefilled display name + sensible defaults.
  const embedUrl = useMemo(() => {
    if (!info?.meetingLink) return null;
    const params = new URLSearchParams();
    params.set('config.prejoinPageEnabled', 'true');
    params.set('config.disableDeepLinking', 'true');
    params.set(
      'config.toolbarButtons',
      JSON.stringify([
        'camera',
        'microphone',
        'chat',
        'desktop',
        'fullscreen',
        'hangup',
        'settings',
        'raisehand',
        'participants-pane',
        'tileview',
      ])
    );
    const hash = `#userInfo.displayName="${encodeURIComponent(info.displayName || 'Patient')}"&userInfo.email="${encodeURIComponent(info.userEmail || '')}"`;
    return `${info.meetingLink}?${params.toString()}${hash}`;
  }, [info]);

  const copyLink = () => {
    if (!info?.meetingLink) return;
    navigator.clipboard.writeText(info.meetingLink);
    toast.success('Meeting link copied');
  };

  const openFullscreen = () => {
    if (!embedUrl) return;
    window.open(embedUrl, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return <p className="text-sm text-gray-500">Loading consultation…</p>;
  }

  if (error) {
    return (
      <div className="card text-center py-12">
        <FiAlertTriangle className="w-8 h-8 mx-auto text-warning-500 mb-2" />
        <p className="text-gray-700">{error}</p>
        <Link to="/appointments" className="btn btn-outline mt-4 inline-flex">
          <FiArrowLeft className="w-4 h-4 mr-1" /> Back to appointments
        </Link>
      </div>
    );
  }

  if (!info) return null;

  const startsAtFmt = format(new Date(info.startsAt), 'EEEE, d MMM · HH:mm');
  const joinOpensFmt = format(new Date(info.joinOpensAt), 'HH:mm');
  const joinClosesFmt = format(new Date(info.joinClosesAt), 'HH:mm');

  if (joined) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setJoined(false)}
              className="text-sm text-primary-600 hover:underline flex items-center gap-1"
            >
              <FiArrowLeft className="w-4 h-4" /> Leave
            </button>
            <span className="text-sm text-gray-700">
              In call with <strong>{info.doctorName}</strong>
            </span>
          </div>
          <button
            onClick={openFullscreen}
            className="btn btn-outline btn-sm"
          >
            <FiMaximize2 className="w-4 h-4 mr-1" /> Open in tab
          </button>
        </div>
        <div className="bg-black rounded-lg overflow-hidden" style={{ height: 'calc(100vh - 220px)', minHeight: '480px' }}>
          <iframe
            title="Jitsi teleconsult"
            src={embedUrl}
            allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
            className="w-full h-full border-0"
          />
        </div>
        <p className="text-xs text-gray-500">
          Video call is hosted via Jitsi Meet's public service. End-to-end
          encryption is on by default. If audio/video doesn't appear, click
          "Open in tab" to grant permissions in a fresh window.
        </p>
      </div>
    );
  }

  // Prejoin lobby
  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/appointments"
          className="text-sm text-primary-600 hover:underline flex items-center gap-1"
        >
          <FiArrowLeft className="w-4 h-4" /> Back to appointments
        </Link>
        <h1 className="text-3xl font-heading font-bold text-gray-900 mt-2">
          Teleconsultation
        </h1>
      </div>

      <div className="card max-w-2xl">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center">
            <FiUser className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h2 className="font-heading text-xl font-bold text-gray-900">
              {info.doctorName}
            </h2>
            <p className="text-sm text-gray-600 capitalize">
              {info.specialty?.replace(/-/g, ' ')}
            </p>
            <p className="text-sm text-gray-700 mt-1 flex items-center gap-1">
              <FiClock className="w-3 h-3" /> {startsAtFmt}
            </p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1 mb-4">
          <p className="flex justify-between">
            <span className="text-gray-500">Join window opens</span>
            <span className="font-medium">{joinOpensFmt}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-gray-500">Join window closes</span>
            <span className="font-medium">{joinClosesFmt}</span>
          </p>
        </div>

        {info.canJoin ? (
          <div className="space-y-3">
            <p className="text-sm text-success-700 bg-success-50 border border-success-200 rounded-lg px-3 py-2">
              The room is open. Click below to enter — your microphone and
              camera permissions will be requested.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setJoined(true)}
                className="btn btn-primary flex-1"
              >
                <FiVideo className="w-4 h-4 mr-1" /> Join call
              </button>
              <button onClick={copyLink} className="btn btn-outline">
                <FiCopy className="w-4 h-4 mr-1" /> Copy link
              </button>
            </div>
          </div>
        ) : info.minutesUntilStart > 0 ? (
          <div className="text-sm text-warning-700 bg-warning-50 border border-warning-200 rounded-lg px-3 py-2">
            The room opens 15 min before start. You can join in{' '}
            <strong>{Math.max(0, info.minutesUntilStart - 15)} minutes</strong>.
          </div>
        ) : (
          <div className="text-sm text-danger-700 bg-danger-50 border border-danger-200 rounded-lg px-3 py-2">
            The join window has closed. Reschedule if the appointment did not
            happen.
          </div>
        )}
      </div>

      <div className="card max-w-2xl text-xs text-gray-500 space-y-1">
        <p className="font-semibold text-gray-700">Before joining</p>
        <p>· Test your camera and microphone — Jitsi will ask for permissions.</p>
        <p>
          · Use a stable connection. WiFi or 4G+ recommended; data usage is ~250
          MB per 30 min.
        </p>
        <p>
          · Have your medication list, recent reports, and symptom notes ready.
        </p>
        <p>
          · The doctor receives the same link via email — if they aren't here
          yet, wait a minute; they may be wrapping up another call.
        </p>
      </div>
    </div>
  );
};

export default Teleconsult;
