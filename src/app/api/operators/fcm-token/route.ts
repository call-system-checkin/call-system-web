import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { operatorId, fcmToken, deviceType } = await request.json()

    if (!operatorId || !fcmToken) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Here you would typically save to your database
    // For now, we'll just log and return success
    console.log("Storing FCM token:", {
      operatorId,
      fcmToken: fcmToken.substring(0, 20) + "...", // Don't log full token
      deviceType,
      timestamp: new Date().toISOString()
    })

    // TODO: Implement database storage
    // await db.deviceInfo.create({
    //   data: {
    //     operatorId,
    //     fcmToken,
    //     deviceType,
    //     createdAt: new Date()
    //   }
    // })

    return NextResponse.json({
      success: true,
      message: "FCM token stored successfully"
    })

  } catch (error) {
    console.error("Error storing FCM token:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
