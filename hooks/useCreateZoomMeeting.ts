import { useState } from 'react';

export interface CreateMeetingParams {
  topic: string;
  start_time: string; // ISO 8601 format
  duration: number; // in minutes
  type?: number;
  settings?: {
    host_video?: boolean;
    participant_video?: boolean;
    join_before_host?: boolean;
    mute_upon_entry?: boolean;
    waiting_room?: boolean;
    audio?: string;
  };
}

export interface MeetingResponse {
  id: number;
  uuid: string;
  topic: string;
  start_time: string;
  duration: number;
  join_url: string;
  start_url: string;
}

export function useCreateZoomMeeting() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meeting, setMeeting] = useState<MeetingResponse | null>(null);

  const createMeeting = async (params: CreateMeetingParams) => {
    try {
      setLoading(true);
      setError(null);
      setMeeting(null);

      const response = await fetch('/api/zoom/create-meeting', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create meeting');
      }

      const data = await response.json();
      setMeeting(data.meeting);
      return data.meeting;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createMeeting,
    loading,
    error,
    meeting,
  };
}
