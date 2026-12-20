import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const paymentMode = String(data.paymentMode || '').trim();
        const donationValue = Number(data.donationValue);
        const requiredFields = [
            ['receiptNo', data.receiptNo],
            ['donatedBy', data.donatedBy],
            ['streetAddress', data.streetAddress],
            ['city', data.city],
            ['state', data.state],
            ['zip', data.zip],
            ['dateOfDonation', data.dateOfDonation],
            ['description', data.description],
        ] as const;
        const missingFields = requiredFields
            .filter(([, value]) => !String(value ?? '').trim())
            .map(([name]) => name);

        if (paymentMode !== 'Cash' && paymentMode !== 'Online') {
            return NextResponse.json({ success: false, error: 'Select Cash or Online as the payment mode.' }, { status: 400 });
        }
        if (paymentMode === 'Cash' && !String(data.authorizedPerson || '').trim()) {
            missingFields.push('authorizedPerson');
        }
        if (paymentMode === 'Online' && !String(data.userUpiId || '').trim()) {
            missingFields.push('userUpiId');
        }
        if (!Number.isFinite(donationValue) || donationValue <= 0) {
            missingFields.push('donationValue');
        }
        if (missingFields.length) {
            return NextResponse.json(
                { success: false, error: `Please provide valid required donation details: ${[...new Set(missingFields)].join(', ')}.` },
                { status: 400 }
            );
        }

        const payload = {
            ...data,
            paymentMode,
            donationValue,
            userUpiId: paymentMode === 'Cash'
                ? `Cash received by ${String(data.authorizedPerson).trim()}`
                : String(data.userUpiId).trim(),
        };

        console.log('[FRONTEND API] Submitting donation to:', `${BACKEND_URL}/api/donate`);
        console.log('[FRONTEND API] Donation data:', { receiptNo: payload.receiptNo, donatedBy: payload.donatedBy, paymentMode });

        // Forward request to Express backend
        const response = await fetch(`${BACKEND_URL}/api/donate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        console.log('[FRONTEND API] Response status:', response.status);

        const result = await response.json();
        console.log('[FRONTEND API] Response data:', result);

        if (!response.ok) {
            return NextResponse.json(
                { success: false, error: result.error || 'Donation failed' },
                { status: response.status }
            );
        }

        return NextResponse.json(
            { 
                success: true, 
                receiptNo: result.receiptNo || data.receiptNo,
                id: result.id
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('[FRONTEND API] Donation Error:', error);
        console.error('[FRONTEND API] Error details:', {
            message: error.message,
            code: error.code,
            cause: error.cause,
            name: error.name
        });

        // Handle connection errors
        if (error?.code === 'ECONNREFUSED' || error?.cause?.code === 'ECONNREFUSED' || error?.message?.includes('fetch failed')) {
            return NextResponse.json(
                { 
                    success: false, 
                    error: `Backend server is not available. Please ensure the backend server is running on ${BACKEND_URL}` 
                },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { 
                success: false, 
                error: error instanceof Error ? error.message : 'Donation submission failed. Please try again later.' 
            },
            { status: 500 }
        );
    }
}
