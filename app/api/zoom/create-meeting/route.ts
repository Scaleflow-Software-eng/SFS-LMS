import { NextRequest, NextResponse } from 'next/server';

interface CreateMeetingRequest {
  topic: string;
  start_time: string; // ISO 8601 format: "2025-11-15T10:00:00Z"
  duration: number; // in minutes
  type?: number; // 1=instant, 2=scheduled, 3=recurring, 8=PAC
  settings?: {
    host_video?: boolean;
    participant_video?: boolean;
    join_before_host?: boolean;
    mute_upon_entry?: boolean;
    waiting_room?: boolean;
    audio?: string; // 'both', 'telephony', 'voip'
  };
}

// Create a Zoom meeting
export async function POST(request: NextRequest) {
  try {
    const body: CreateMeetingRequest = await request.json();

    // Validate required fields
    if (!body.topic) {
      return NextResponse.json(
        { error: 'Meeting topic is required' },
        { status: 400 }
      );
    }

    if (!body.start_time) {
      return NextResponse.json(
        { error: 'Start time is required' },
        { status: 400 }
      );
    }

    if (!body.duration) {
      return NextResponse.json(
        { error: 'Duration is required' },
        { status: 400 }
      );
    }

    const clientId = process.env.NEXT_PUBLIC_ZOOM_CLIENT_ID;
    const clientSecret = process.env.ZOOM_CLIENT_SECRET;
    const accountId = process.env.ZOOM_ACCOUNT_ID;

    if (!clientId || !clientSecret || !accountId) {
      return NextResponse.json(
        { error: 'Zoom credentials not configured' },
        { status: 500 }
      );
    }

    // Get OAuth access token using account_credentials grant type
    const tokenUrl = 'https://zoom.us/oauth/token';
    const encodedCredentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    console.log('Getting Zoom access token with account_credentials...');
    
    const tokenResponse = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedCredentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `grant_type=account_credentials&account_id=${accountId}`,
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      console.error('Token error:', errorData);
      throw new Error(`Failed to get access token: ${JSON.stringify(errorData)}`);
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    console.log('Access token obtained, creating meeting...');

    // Create the meeting using "me" endpoint (account owner)
    const meetingResponse = await fetch(
      `https://api.zoom.us/v2/users/me/meetings`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: body.topic,
          type: body.type || 2, // Default to scheduled meeting
          start_time: body.start_time,
          duration: body.duration,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          settings: {
            host_video: body.settings?.host_video ?? true,
            participant_video: body.settings?.participant_video ?? true,
            cn_meeting: false,
            in_meeting: false,
            join_before_host: body.settings?.join_before_host ?? true,
            mute_upon_entry: body.settings?.mute_upon_entry ?? false,
            waiting_room: body.settings?.waiting_room ?? false,
            audio: body.settings?.audio ?? 'both',
            auto_recording: 'none',
            approval_type: 0,
            registered_users_only: false,
            meeting_authentication: false,
            enforce_login: false,
            enforce_login_domains: '',
          },
        }),
      }
    );

    if (!meetingResponse.ok) {
      const error = await meetingResponse.json();
      console.error('Zoom API error:', error);
      throw new Error(`Failed to create meeting: ${error.message}`);
    }

    const meetingData = await meetingResponse.json();

    return NextResponse.json({
      success: true,
      meeting: {
        id: meetingData.id,
        uuid: meetingData.uuid,
        topic: meetingData.topic,
        start_time: meetingData.start_time,
        duration: meetingData.duration,
        join_url: meetingData.join_url,
        start_url: meetingData.start_url,
      },
    });
  } catch (error) {
    console.error('Error creating Zoom meeting:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to create meeting',
        success: false 
      },
      { status: 500 }
    );
  }
}
