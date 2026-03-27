import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

// Generate JWT token for Zoom
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("📥 Generate token request body:", body);
    
    let { meetingNumber } = body;

    // Convert to string if it's a number
    if (typeof meetingNumber === 'number') {
      meetingNumber = meetingNumber.toString();
    }

    if (!meetingNumber || meetingNumber.trim() === '') {
      console.error("❌ Meeting number is missing or empty:", meetingNumber);
      return NextResponse.json(
        { error: 'Meeting number is required' },
        { status: 400 }
      );
    }

    const clientId = process.env.NEXT_PUBLIC_ZOOM_CLIENT_ID;
    const clientSecret = process.env.ZOOM_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: 'Zoom credentials not configured' },
        { status: 500 }
      );
    }

    // Create JWT token for Zoom
    const payload = {
      iss: clientId,
      exp: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour expiration
    };

    const token = jwt.sign(payload, clientSecret, { algorithm: 'HS256' });

    console.log("✅ Token generated successfully for meeting:", meetingNumber);
    return NextResponse.json({
      token,
      meetingNumber,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error('Error generating Zoom token:', error);
    return NextResponse.json(
      { error: 'Failed to generate token' },
      { status: 500 }
    );
  }
}
