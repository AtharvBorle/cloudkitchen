import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { uploadImage } from "@/lib/upload";
import { ApiError } from "@/lib/api-error";
import jwt from "jsonwebtoken";
import { validateEmail } from "@/lib/email-validation";
import { validateKitchenName } from "@/lib/kitchen-validation";
import { isGracePeriodExpired, anonymizeUserAccount, restoreAccountIfWithinGracePeriod } from "@/lib/account-deletion";
import { generate6DigitOtp, setOtp, verifyOtp, consumeOtp, isMasterOtpEnabled, MASTER_OTP } from "@/lib/otpStore";
import { sendOtpSms } from "@/lib/smsService";
import { sendSellerApplicationSubmittedEmail, sendSellerSubscriptionInvoiceEmail, sendPasswordChangedEmail, sendPasswordResetEmailOtp } from "@/lib/emailService";
import { verifyOnboardingPaymentToken, type OnboardingPaymentTokenPayload } from "@/controllers/sellerSubscriptionController";

export const registerUser = async (req: Request) => {
    const contentType = req.headers.get('content-type') || "";

    let finalName, finalEmail, finalPhone, finalPassword, finalRole, finalSellerType, finalCity, finalPincode, finalBusinessName, finalAddressFlat, finalAddressArea, finalAddressLandmark, finalBusinessCategory, finalFoodType;
    let finalLatitude: number | null = null, finalLongitude: number | null = null, finalIsLocationPinned = false;
    let adhaarUrl = "pending_url", fssaiUrl = null, lightBillUrl = null, passbookUrl = null;
    let kitchenImages: string[] = [];
    let cuisineImages: string[] = [];
    let roomImages: string[] = [];
    let preRegPaymentToken: string | null = null;

    if (contentType.includes('application/json')) {
        const body = await req.json();
        finalName = body.name || body.ownerName;
        finalEmail = body.email;
        finalPhone = body.phone;
        finalPassword = body.password;
        finalRole = body.role || (body.businessName ? "SELLER" : "USER");
        finalSellerType = body.sellerType || "FOOD";
        if (body.categories) {
            try {
                const parsed = typeof body.categories === "string" ? JSON.parse(body.categories) : body.categories;
                if (Array.isArray(parsed) && parsed.length > 0) {
                    finalSellerType = parsed.join(", ");
                }
            } catch {
                if (typeof body.categories === "string" && body.categories.trim()) {
                    finalSellerType = body.categories.trim();
                }
            }
        }
        finalCity = body.city;
        finalPincode = body.pincode;
        finalBusinessName = body.businessName;
        finalAddressFlat = body.addressFlat || "";
        finalAddressArea = body.addressArea || body.address || "";
        finalAddressLandmark = body.addressLandmark || null;
        finalBusinessCategory = body.businessCategory || body.sellerType || "FOOD";
        finalFoodType = body.foodType || "BOTH";

        if (body.latitude !== undefined && body.latitude !== null && body.latitude !== "") {
            finalLatitude = parseFloat(body.latitude);
        } else if (body.lat !== undefined && body.lat !== null && body.lat !== "") {
            finalLatitude = parseFloat(body.lat);
        } else if (body.locationCoordinates?.lat) {
            finalLatitude = parseFloat(body.locationCoordinates.lat);
        }

        if (body.longitude !== undefined && body.longitude !== null && body.longitude !== "") {
            finalLongitude = parseFloat(body.longitude);
        } else if (body.lng !== undefined && body.lng !== null && body.lng !== "") {
            finalLongitude = parseFloat(body.lng);
        } else if (body.locationCoordinates?.lng) {
            finalLongitude = parseFloat(body.locationCoordinates.lng);
        }

        if (body.isLocationPinned !== undefined) {
            finalIsLocationPinned = Boolean(body.isLocationPinned);
        } else if (finalLatitude !== null && finalLongitude !== null) {
            finalIsLocationPinned = true;
        }

        if (body.adhaarUrl) adhaarUrl = body.adhaarUrl;
        if (body.identityProofUrl) adhaarUrl = body.identityProofUrl;
        if (body.fssaiUrl) fssaiUrl = body.fssaiUrl;
        if (body.lightBillUrl) lightBillUrl = body.lightBillUrl;
        if (body.utilityBillUrl) lightBillUrl = body.utilityBillUrl;
        if (body.passbookUrl) passbookUrl = body.passbookUrl;
        if (Array.isArray(body.kitchenImages)) kitchenImages = body.kitchenImages;
        if (Array.isArray(body.kitchenPhotos)) kitchenImages = body.kitchenPhotos.filter(Boolean);
        if (Array.isArray(body.cuisineImages)) cuisineImages = body.cuisineImages;
        if (Array.isArray(body.cuisinePhotos)) cuisineImages = body.cuisinePhotos.filter(Boolean);
        if (Array.isArray(body.roomImages)) roomImages = body.roomImages;
        if (Array.isArray(body.roomPhotos)) roomImages = body.roomPhotos.filter(Boolean);
        if (typeof body.preRegPaymentToken === "string" && body.preRegPaymentToken.trim()) {
            preRegPaymentToken = body.preRegPaymentToken.trim();
        }
    } else {
        const formData = await req.formData();

        finalName = (formData.get("name") || formData.get("ownerName")) as string;
        finalEmail = formData.get("email") as string;
        finalPhone = formData.get("phone") as string;
        finalPassword = formData.get("password") as string;
        finalRole = (formData.get("role") || (formData.get("businessName") ? "SELLER" : "USER")) as string;
        finalSellerType = (formData.get("sellerType") || "FOOD") as string;
        const rawCategories = formData.get("categories");
        if (rawCategories) {
            try {
                const parsed = typeof rawCategories === "string" ? JSON.parse(rawCategories) : rawCategories;
                if (Array.isArray(parsed) && parsed.length > 0) {
                    finalSellerType = parsed.join(", ");
                }
            } catch {
                if (typeof rawCategories === "string" && rawCategories.trim()) {
                    finalSellerType = rawCategories.trim();
                }
            }
        }
        finalCity = formData.get("city") as string;
        finalPincode = formData.get("pincode") as string;
        finalBusinessName = formData.get("businessName") as string;
        finalAddressFlat = (formData.get("addressFlat") || "") as string;
        finalAddressArea = (formData.get("addressArea") || formData.get("address") || "") as string;
        finalAddressLandmark = (formData.get("addressLandmark") || "") as string;
        finalBusinessCategory = (formData.get("businessCategory") || formData.get("sellerType") || "FOOD") as string;
        finalFoodType = (formData.get("foodType") || "BOTH") as string;
        const rawPaymentToken = formData.get("preRegPaymentToken");
        if (typeof rawPaymentToken === "string" && rawPaymentToken.trim()) {
            preRegPaymentToken = rawPaymentToken.trim();
        }

        const rawLat = formData.get("latitude") || formData.get("lat");
        const rawLng = formData.get("longitude") || formData.get("lng");
        const rawPinned = formData.get("isLocationPinned");

        if (rawLat && rawLat !== "") finalLatitude = parseFloat(rawLat as string);
        if (rawLng && rawLng !== "") finalLongitude = parseFloat(rawLng as string);
        if (rawPinned !== null && rawPinned !== undefined) {
            finalIsLocationPinned = rawPinned === "true" || rawPinned === "1";
        } else if (finalLatitude !== null && finalLongitude !== null) {
            finalIsLocationPinned = true;
        }

        const saveFile = async (file: File | null) => {
            if (!file || typeof file === "string" || file.size === 0) return null;
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);
            return await uploadImage(buffer, file.type, file.name, "sellers");
        };

        try {
            console.log("Starting concurrent file uploads for seller registration...");
            const adhaarFile = (formData.get("adhaarFile") || formData.get("identityProofFile")) as File;
            const adhaarFrontFile = formData.get("adhaarFrontFile") as File;
            const adhaarBackFile = formData.get("adhaarBackFile") as File;
            const fssaiFile = (formData.get("fssaiFile") || formData.get("fssaiLicenseFile")) as File;
            const lightBillFile = (formData.get("lightBillFile") || formData.get("utilityBillFile") || formData.get("electricityBillFile")) as File;
            const passbookFile = (formData.get("passbookFile") || formData.get("bankPassbookFile")) as File;

            const kitchenFiles: File[] = [];
            for (let i = 0; i < 4; i++) {
                const kFile = (formData.get(`kitchenImage_${i}`) || formData.get(`kitchenPhoto_${i}`)) as File;
                if (kFile && typeof kFile !== "string" && kFile.size > 0) kitchenFiles.push(kFile);
            }

            const cuisineFiles: File[] = [];
            for (let i = 0; i < 4; i++) {
                const cFile = (formData.get(`cuisineImage_${i}`) || formData.get(`cuisinePhoto_${i}`)) as File;
                if (cFile && typeof cFile !== "string" && cFile.size > 0) cuisineFiles.push(cFile);
            }

            const roomFiles: File[] = [];
            for (let i = 0; i < 4; i++) {
                const rFile = (formData.get(`roomImage_${i}`) || formData.get(`roomPhoto_${i}`)) as File;
                if (rFile && typeof rFile !== "string" && rFile.size > 0) roomFiles.push(rFile);
            }

            // Await all upload promises concurrently
            const [savedAdhaar, savedAdhaarFront, savedAdhaarBack, savedFssai, savedLightBill, savedPassbook, resolvedKitchen, resolvedCuisine, resolvedRooms] = await Promise.all([
                saveFile(adhaarFile),
                saveFile(adhaarFrontFile),
                saveFile(adhaarBackFile),
                saveFile(fssaiFile),
                saveFile(lightBillFile),
                saveFile(passbookFile),
                Promise.all(kitchenFiles.map(saveFile)),
                Promise.all(cuisineFiles.map(saveFile)),
                Promise.all(roomFiles.map(saveFile))
            ]);

            if (savedAdhaarFront && savedAdhaarBack) {
                adhaarUrl = JSON.stringify([savedAdhaarFront, savedAdhaarBack]);
                console.log("Aadhar card saved (front & back):", adhaarUrl);
            } else if (savedAdhaarFront) {
                adhaarUrl = JSON.stringify([savedAdhaarFront]);
            } else if (savedAdhaar) {
                adhaarUrl = savedAdhaar;
                console.log("Aadhar card saved:", adhaarUrl);
            }

            if (savedFssai) {
                fssaiUrl = savedFssai;
                console.log("FSSAI license saved:", fssaiUrl);
            }

            if (savedLightBill) {
                lightBillUrl = savedLightBill;
                console.log("Light bill saved:", lightBillUrl);
            }

            if (savedPassbook) {
                passbookUrl = savedPassbook;
                console.log("Passbook saved:", passbookUrl);
            }

            kitchenImages = resolvedKitchen.filter(Boolean) as string[];
            cuisineImages = resolvedCuisine.filter(Boolean) as string[];
            roomImages = resolvedRooms.filter(Boolean) as string[];

            console.log("All concurrent file uploads completed for seller registration.");
        } catch (uploadError: any) {
            console.error("File upload error during registration:", uploadError);
            throw new ApiError(`Upload failed: ${uploadError.message}`, 500);
        }
    }

    console.log("Registering user:", { finalName, finalEmail, finalRole });

    // Clean email if provided
    finalEmail = finalEmail && typeof finalEmail === "string" && finalEmail.trim() !== "" ? finalEmail.trim() : null;

    if (!finalName || !finalPassword || !finalRole) {
        console.error("Missing required fields for registration");
        throw new ApiError("Missing required fields: Name and password are required", 400);
    }

    if (finalRole !== "USER" && !finalEmail) {
        throw new ApiError("Email is required for business and seller registrations.", 400);
    }

    if (typeof finalPassword !== "string" || finalPassword.length < 6) {
        throw new ApiError("Password must be at least 6 characters long", 400);
    }

    if (finalPhone) {
        const rawDigits = String(finalPhone).replace(/\D/g, "");
        // Strip country code (e.g. 91) if present and extract the 10-digit mobile number
        const phoneDigits = rawDigits.length > 10 ? rawDigits.slice(-10) : rawDigits;
        if (phoneDigits.length !== 10) {
            throw new ApiError("Please provide a valid 10-digit phone number", 400);
        }
        finalPhone = phoneDigits;
    } else if (finalRole === "USER") {
        throw new ApiError("Please provide a valid 10-digit mobile number", 400);
    }

    if (finalEmail) {
        const emailCheck = validateEmail(finalEmail);
        if (!emailCheck.isValid) {
            throw new ApiError(emailCheck.error || "Please enter a valid email address.", 400);
        }
        finalEmail = emailCheck.normalizedEmail;

        const existingUser = await db.user.findUnique({
            where: { email: finalEmail },
            include: { sellerProfile: true },
        });

        if (existingUser) {
            console.error("User account already exists with email:", finalEmail);
            throw new ApiError("An account with this email address already exists. Please sign in.", 409);
        }
    }

    if (finalRole === "SELLER" || finalBusinessName) {
        const candidateName = finalBusinessName || `${finalName}'s Kitchen`;
        const kitchenCheck = validateKitchenName(candidateName);
        if (!kitchenCheck.isValid) {
            throw new ApiError(kitchenCheck.error || "Please enter a valid kitchen / business name.", 400);
        }
        finalBusinessName = kitchenCheck.normalizedName;
    }

    if (finalPhone) {
        const existingPhoneUser = await db.user.findFirst({
            where: {
                OR: [
                    { phone: finalPhone },
                    { phone: `+91${finalPhone}` },
                    { phone: `+91 ${finalPhone}` },
                    { phone: { contains: finalPhone } }
                ]
            }
        });
        if (existingPhoneUser) {
            console.error("User account already exists with phone:", finalPhone);
            throw new ApiError("An account with this mobile number already exists. Please sign in.", 409);
        }
    }

    let verifiedOnboardingSub: OnboardingPaymentTokenPayload | null = null;
    if (finalRole === "SELLER" && preRegPaymentToken) {
        verifiedOnboardingSub = verifyOnboardingPaymentToken(preRegPaymentToken);
        const existingPlan = await db.subscriptionPlan.findUnique({
            where: { id: verifiedOnboardingSub.planId }
        });
        if (!existingPlan) {
            throw new ApiError("Selected subscription plan is no longer available.", 404);
        }
        const duplicatePayment = await db.subscription.findFirst({
            where: {
                OR: [
                    { razorpayOrderId: verifiedOnboardingSub.razorpayOrderId },
                    { razorpayPaymentId: verifiedOnboardingSub.razorpayPaymentId },
                ]
            }
        });
        if (duplicatePayment) {
            throw new ApiError("This subscription payment has already been linked to another seller account.", 409);
        }
    }

    const passwordHash = await bcrypt.hash(finalPassword, 10);

    // Normalize city and pincode from address if empty
    const fullAddress = `${finalAddressFlat || ""} ${finalAddressArea || ""}`.trim();
    if (!finalPincode) {
        const match = fullAddress.match(/\b\d{6}\b/);
        finalPincode = match ? match[0] : "411038";
    }
    if (!finalCity) {
        if (/bangalore|bengaluru/i.test(fullAddress)) finalCity = "Bangalore";
        else if (/pune/i.test(fullAddress)) finalCity = "Pune";
        else if (/mumbai/i.test(fullAddress)) finalCity = "Mumbai";
        else if (/delhi/i.test(fullAddress)) finalCity = "Delhi";
        else finalCity = "Pune";
    }

    try {
        const result = await db.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    name: finalName,
                    email: finalEmail || undefined,
                    phone: finalPhone || "",
                    city: finalCity || "",
                    pincode: finalPincode || "",
                    passwordHash,
                    role: finalRole as any,
                    isActive: true,
                },
            });

            console.log("User record ready:", user.id);
            let createdSellerProfile: any = null;

            if (finalRole === "SELLER") {
                console.log("Creating seller profile...");
                const generatedTrackingId = `SHOP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
                createdSellerProfile = await tx.sellerProfile.create({
                    data: {
                        userId: user.id,
                        type: finalSellerType || "FOOD",
                        businessName: finalBusinessName || `${finalName}'s Kitchen`,
                        addressFlat: finalAddressFlat || "",
                        addressLocality: finalAddressArea || "",
                        addressLandmark: finalAddressLandmark || null,
                        latitude: finalLatitude,
                        longitude: finalLongitude,
                        isLocationPinned: finalIsLocationPinned,
                        kitchenImages: Array.isArray(kitchenImages) ? JSON.stringify(kitchenImages) : "[]",
                        cuisineImages: Array.isArray(cuisineImages) ? JSON.stringify(cuisineImages) : "[]",
                        roomImages: Array.isArray(roomImages) ? JSON.stringify(roomImages) : "[]",
                        adhaarUrl: adhaarUrl || "pending_url",
                        fssaiUrl: fssaiUrl || null,
                        lightBillUrl: lightBillUrl || null,
                        passbookUrl: passbookUrl || null,
                        trackingId: generatedTrackingId,
                        businessCategory: finalBusinessCategory || "FOOD",
                        foodType: finalFoodType || "BOTH",
                        foodVerificationStatus: (finalBusinessCategory === "PROPERTY") ? "NONE" : "PENDING",
                        propertyVerificationStatus: (finalBusinessCategory === "PROPERTY" || finalBusinessCategory === "BOTH") ? "PENDING" : "NONE",
                    }
                });
                console.log("Seller profile created successfully with tracking ID:", generatedTrackingId);

                if (verifiedOnboardingSub) {
                    const validUntil = new Date();
                    validUntil.setMonth(validUntil.getMonth() + (verifiedOnboardingSub.durationMonths || 1));

                    await (tx as any).subscription.create({
                        data: {
                            sellerId: createdSellerProfile.id,
                            planId: verifiedOnboardingSub.planId,
                            status: "ACTIVE",
                            amount: verifiedOnboardingSub.amountPaid,
                            validUntil,
                            razorpayOrderId: verifiedOnboardingSub.razorpayOrderId,
                            razorpayPaymentId: verifiedOnboardingSub.razorpayPaymentId,
                            appliedCoupon: verifiedOnboardingSub.couponCode || null,
                        }
                    });

                    if (verifiedOnboardingSub.couponCode) {
                        try {
                            await tx.subscriptionCoupon.update({
                                where: { code: verifiedOnboardingSub.couponCode.toUpperCase() },
                                data: { currentUsage: { increment: 1 } }
                            });
                        } catch (couponErr) {
                            console.warn("Coupon usage increment skipped during onboarding:", couponErr);
                        }
                    }
                }
            }

            return {
                user: { id: user.id, email: user.email, name: user.name, role: user.role },
                sellerProfile: createdSellerProfile ? {
                    id: createdSellerProfile.id,
                    trackingId: createdSellerProfile.trackingId,
                    businessName: createdSellerProfile.businessName,
                    verificationStatus: createdSellerProfile.verificationStatus,
                    latitude: createdSellerProfile.latitude,
                    longitude: createdSellerProfile.longitude,
                    isLocationPinned: createdSellerProfile.isLocationPinned,
                } : undefined
            };
        });
 
        if (result.sellerProfile && result.user.email) {
            sendSellerApplicationSubmittedEmail({
                sellerName: result.user.name,
                sellerEmail: result.user.email,
                businessName: result.sellerProfile.businessName,
                trackingId: result.sellerProfile.trackingId,
                category: finalBusinessCategory || "FOOD",
                phone: finalPhone || ""
            }).catch((err) => console.error("[EmailService] Failed to send seller application submitted email:", err));

            if (verifiedOnboardingSub) {
                const validUntil = new Date();
                validUntil.setMonth(validUntil.getMonth() + (verifiedOnboardingSub.durationMonths || 1));
                sendSellerSubscriptionInvoiceEmail({
                    sellerName: result.user.name,
                    sellerEmail: result.user.email,
                    businessName: result.sellerProfile.businessName || "Your Kitchen",
                    planName: verifiedOnboardingSub.planName,
                    planCategory: verifiedOnboardingSub.planCategory || "General",
                    amountPaid: verifiedOnboardingSub.amountPaid,
                    invoiceNumber: `INV-${verifiedOnboardingSub.razorpayPaymentId.slice(-8).toUpperCase()}`,
                    invoiceDate: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                    validUntil: validUntil.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                    paymentId: verifiedOnboardingSub.amountPaid <= 0 ? "100% Coupon (Free)" : verifiedOnboardingSub.razorpayPaymentId,
                }).catch((err) => console.error("[EmailService] Failed to send onboarding subscription invoice email:", err));
            }
        }

        return result;
    } catch (dbError: any) {
        console.error("Database registration error:", dbError);
        throw dbError;
    }
};

export const loginUser = async (req: Request) => {
    const body = await req.json();
    const { email, password, phone, otp, loginType } = body;

    // Handle OTP Login (default OTP 123456)
    if (loginType === "OTP_USER" || (phone && (otp || !password))) {
        const rawPhone = String(phone || "").replace(/\D/g, "");
        const phoneDigits = rawPhone.length > 10 ? rawPhone.slice(-10) : rawPhone;
        const trimmedOtp = String(otp || "").trim();

        if (phoneDigits.length !== 10) {
            throw new ApiError("Please provide a valid 10-digit mobile number.", 400);
        }

        const isValidOtp = verifyOtp(phoneDigits, trimmedOtp, "login");
        if (!isValidOtp) {
            throw new ApiError("Invalid or expired OTP. Please enter the valid 6-digit OTP received via SMS.", 400);
        }
        consumeOtp(phoneDigits, "login");

        const user = await db.user.findFirst({
            where: {
                OR: [
                    { phone: phoneDigits },
                    { phone: `+91${phoneDigits}` },
                    { phone: `+91 ${phoneDigits}` },
                    { phone: { contains: phoneDigits } }
                ],
                role: "USER"
            }
        });

        if (!user) {
            throw new ApiError("No registered user account found with this phone number.", 404);
        }

        if (user.isPermanentlyDeleted) {
            throw new ApiError("This account has been permanently deleted and cannot be accessed.", 403);
        }

        if (user.deletedAt) {
            if (isGracePeriodExpired(user.deletedAt)) {
                await anonymizeUserAccount(user.id);
                throw new ApiError("Your account deletion grace period has expired and the account has been permanently deleted.", 403);
            } else {
                await restoreAccountIfWithinGracePeriod(user);
            }
        } else if (user.isActive === false) {
            throw new ApiError("Your account is inactive. Please contact the administrator.", 403);
        }

        const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "fallback_secret_for_development_only";
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email || "",
                role: user.role,
                name: user.name
            },
            secret,
            { algorithm: "HS256", expiresIn: "30d" }
        );

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email || "",
                role: user.role
            }
        };
    }

    // Password login
    const identifier = String(email || phone || "").trim();
    if (!identifier || !password) {
        throw new ApiError("Email/phone and password are required. Please enter your credentials.", 400);
    }

    const rawDigits = identifier.replace(/\D/g, "");
    const isPhone = rawDigits.length >= 10 && !identifier.includes("@");
    let user = null;

    if (isPhone) {
        const phoneDigits = rawDigits.length > 10 ? rawDigits.slice(-10) : rawDigits;
        user = await db.user.findFirst({
            where: {
                OR: [
                    { phone: phoneDigits },
                    { phone: `+91${phoneDigits}` },
                    { phone: `+91 ${phoneDigits}` },
                    { phone: { contains: phoneDigits } }
                ]
            }
        });
    } else {
        user = await db.user.findUnique({
            where: { email: identifier.toLowerCase() }
        });
    }

    if (!user) {
        throw new ApiError("Invalid email or password. Please check your credentials and try again.", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
        throw new ApiError("Invalid email or password. Please check your credentials and try again.", 401);
    }

    if (user.isPermanentlyDeleted) {
        throw new ApiError("This account has been permanently deleted and cannot be accessed.", 403);
    }

    if (user.deletedAt) {
        if (isGracePeriodExpired(user.deletedAt)) {
            await anonymizeUserAccount(user.id);
            throw new ApiError("Your account deletion grace period has expired and the account has been permanently deleted.", 403);
        } else {
            await restoreAccountIfWithinGracePeriod(user);
        }
    } else if (user.isActive === false) {
        throw new ApiError("Your account is inactive. Please contact the administrator.", 403);
    }

    // Use NEXTAUTH_SECRET as the JWT secret, or a fallback for dev
    const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "fallback_secret_for_development_only";

    // Create a robust JWT payload
    const token = jwt.sign(
        {
            id: user.id,
            email: user.email || "",
            role: user.role,
            name: user.name
        },
        secret,
        { algorithm: "HS256", expiresIn: "30d" } // 30 day expiration for mobile convenience
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email || "",
            role: user.role
        }
    };
};

export const forgotPasswordRequest = async (req: Request) => {
    const { email, role, phone, identifier, method } = await req.json();

    const rawInput = (identifier || email || phone || "").trim();
    if (!rawInput) {
        throw new ApiError("Email or mobile number is required.", 400);
    }

    const requestedRole = (role || "").toUpperCase();
    const isEmailInput = rawInput.includes("@");
    const chosenMethod = method ? String(method).toLowerCase() : (isEmailInput ? "email" : "phone");

    let user = null;
    let normalizedEmail = "";
    let phoneDigits = "";

    if (chosenMethod === "email" || isEmailInput) {
        const emailCheck = validateEmail(rawInput);
        if (!emailCheck.isValid) {
            throw new ApiError(emailCheck.error || "Please enter a valid email address.", 400);
        }
        normalizedEmail = emailCheck.normalizedEmail;

        user = await db.user.findFirst({
            where: {
                email: normalizedEmail,
                ...(requestedRole ? { role: requestedRole } : {})
            },
            include: { sellerProfile: true }
        });

        if (!user) {
            user = await db.user.findUnique({
                where: { email: normalizedEmail },
                include: { sellerProfile: true }
            });
        }
    } else {
        const rawDigits = rawInput.replace(/\D/g, "");
        if (rawDigits.length < 10) {
            throw new ApiError("Please enter a valid 10-digit mobile number.", 400);
        }
        phoneDigits = rawDigits.length > 10 ? rawDigits.slice(-10) : rawDigits;

        user = await db.user.findFirst({
            where: {
                OR: [
                    { phone: phoneDigits },
                    { phone: `+91${phoneDigits}` },
                    { phone: `+91 ${phoneDigits}` },
                    { phone: { contains: phoneDigits } }
                ],
                ...(requestedRole ? { role: requestedRole } : {})
            },
            include: { sellerProfile: true }
        });

        if (!user) {
            user = await db.user.findFirst({
                where: {
                    OR: [
                        { phone: phoneDigits },
                        { phone: `+91${phoneDigits}` },
                        { phone: `+91 ${phoneDigits}` },
                        { phone: { contains: phoneDigits } }
                    ]
                },
                include: { sellerProfile: true }
            });
        }
    }

    // If account not found in database:
    if (!user) {
        const entity = requestedRole === "SELLER" ? "seller" : "user";
        const medium = chosenMethod === "email" ? "this email ID" : "this mobile number";
        throw new ApiError(`No ${entity} found with ${medium}`, 404);
    }

    // Role Verification & Strict Separation:
    if (requestedRole === "SELLER") {
        if (user.role !== "SELLER") {
            throw new ApiError("This account is not registered as a Seller/Kitchen account.", 403);
        }
    } else if (requestedRole === "USER") {
        if (user.role !== "USER") {
            throw new ApiError("This account is registered as a partner/seller. Please use the appropriate portal.", 403);
        }
    }

    const masterMode = isMasterOtpEnabled();
    const generatedOtp = masterMode ? MASTER_OTP : generate6DigitOtp();

    if (chosenMethod === "email") {
        if (!user.email) {
            throw new ApiError("No email address is linked to this account. Please use mobile number.", 400);
        }
        const targetEmail = user.email.toLowerCase().trim();
        setOtp(targetEmail, generatedOtp, "forgot_password");

        if (!masterMode) {
            sendPasswordResetEmailOtp({
                email: user.email,
                otp: generatedOtp,
                userName: user.name || (requestedRole === "SELLER" ? "Kitchen Partner" : "Customer"),
            }).catch((mailErr) => {
                console.error("[EmailService] Failed to send forgot-password OTP email:", mailErr);
            });
        } else {
            console.log(`[authController] Master OTP active. Suppressing reset email to ${user.email}.`);
        }

        return {
            success: true,
            method: "email",
            message: `OTP sent successfully to your email (${user.email}). Valid for 10 minutes.`,
            email: user.email,
            phone: user.phone,
        };
    } else {
        if (!user.phone) {
            throw new ApiError("No mobile number is linked to this account. Please use email.", 400);
        }
        const cleanUserPhone = user.phone.replace(/\D/g, "").slice(-10);
        setOtp(cleanUserPhone, generatedOtp, "forgot_password");

        if (!masterMode) {
            sendOtpSms(cleanUserPhone, generatedOtp).catch((smsErr) => {
                console.error("[SmsService] Failed to send forgot-password OTP SMS:", smsErr);
            });
        } else {
            console.log(`[authController] Master OTP active. Suppressing reset SMS to ${cleanUserPhone}.`);
        }

        const maskedPhone = cleanUserPhone.length >= 4 ? ` ending in ${cleanUserPhone.slice(-4)}` : "";

        return {
            success: true,
            method: "phone",
            message: `OTP sent successfully to your registered mobile number${maskedPhone}. Valid for 10 minutes.`,
            email: user.email,
            phone: user.phone,
        };
    }
};

export const resetPasswordWithOtp = async (req: Request) => {
    const { email, phone, identifier, otp, newPassword, confirmPassword, role } = await req.json();

    const rawInput = (identifier || email || phone || "").trim();
    if (!rawInput) {
        throw new ApiError("Email or mobile number is required.", 400);
    }

    if (!otp) {
        throw new ApiError("OTP code is required.", 400);
    }

    const trimmedOtp = String(otp).trim();

    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
        throw new ApiError("Password must be at least 6 characters long.", 400);
    }

    if (confirmPassword && newPassword !== confirmPassword) {
        throw new ApiError("Passwords do not match.", 400);
    }

    const requestedRole = (role || "").toUpperCase();

    let user = null;
    const isEmailInput = rawInput.includes("@");

    if (isEmailInput) {
        const normalizedEmail = rawInput.toLowerCase();
        user = await db.user.findFirst({
            where: {
                email: normalizedEmail,
                ...(requestedRole ? { role: requestedRole } : {})
            }
        });
        if (!user) {
            user = await db.user.findUnique({ where: { email: normalizedEmail } });
        }
    } else {
        const rawDigits = rawInput.replace(/\D/g, "");
        const phoneDigits = rawDigits.length > 10 ? rawDigits.slice(-10) : rawDigits;
        user = await db.user.findFirst({
            where: {
                OR: [
                    { phone: phoneDigits },
                    { phone: `+91${phoneDigits}` },
                    { phone: `+91 ${phoneDigits}` },
                    { phone: { contains: phoneDigits } }
                ],
                ...(requestedRole ? { role: requestedRole } : {})
            }
        });
        if (!user) {
            user = await db.user.findFirst({
                where: {
                    OR: [
                        { phone: phoneDigits },
                        { phone: `+91${phoneDigits}` },
                        { phone: `+91 ${phoneDigits}` },
                        { phone: { contains: phoneDigits } }
                    ]
                }
            });
        }
    }

    if (!user) {
        const entity = requestedRole === "SELLER" ? "seller" : "user";
        throw new ApiError(`No ${entity} found with the provided credentials.`, 404);
    }

    if (requestedRole === "SELLER") {
        if (user.role !== "SELLER") {
            throw new ApiError("This account is not a Seller account.", 403);
        }
    } else if (requestedRole === "USER") {
        if (user.role !== "USER") {
            throw new ApiError("Access denied. Please reset password from the appropriate portal.", 403);
        }
    }

    // Verify OTP against otpStore (by phone or email)
    const cleanUserPhone = user.phone ? String(user.phone).replace(/\D/g, "").slice(-10) : "";
    const isOtpValid = (user.email && verifyOtp(user.email.toLowerCase().trim(), trimmedOtp, "forgot_password")) ||
                       (cleanUserPhone && verifyOtp(cleanUserPhone, trimmedOtp, "forgot_password"));

    if (!isOtpValid) {
        throw new ApiError("Invalid or expired OTP. Please verify the 6-digit OTP code and try again.", 400);
    }

    if (user.email) consumeOtp(user.email.toLowerCase().trim(), "forgot_password");
    if (cleanUserPhone) consumeOtp(cleanUserPhone, "forgot_password");

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await db.user.update({
        where: { id: user.id },
        data: { passwordHash }
    });

    if (user.email) {
        sendPasswordChangedEmail({
            userName: user.name,
            userEmail: user.email,
            role: user.role,
            timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
        }).catch((err) => console.error("[EmailService] Failed to send password reset email:", err));
    }

    return {
        success: true,
        message: "Password has been reset successfully. You can now log in with your new password."
    };
};

export const checkEmailAvailability = async (req: Request) => {
    let email = "";
    if (req.method === "POST") {
        try {
            const body = await req.json();
            email = body.email || "";
        } catch {
            email = "";
        }
    } else {
        const url = new URL(req.url);
        email = url.searchParams.get("email") || "";
    }

    if (!email || typeof email !== "string" || !email.trim()) {
        throw new ApiError("Email address is required.", 400);
    }

    const emailCheck = validateEmail(email);
    if (!emailCheck.isValid) {
        throw new ApiError(emailCheck.error || "Please enter a valid email address.", 400);
    }

    const normalizedEmail = emailCheck.normalizedEmail;

    const existingUser = await db.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true, email: true, role: true, isActive: true }
    });

    if (existingUser) {
        return {
            available: false,
            exists: true,
            email: normalizedEmail,
            isActive: existingUser.isActive,
            message: "An account with this email address already exists. Please sign in or use a different email."
        };
    }

    return {
        available: true,
        exists: false,
        email: normalizedEmail,
        message: "Email is available and verified."
    };
};

export const checkPhoneAvailability = async (req: Request) => {
    let rawPhone = "";
    if (req.method === "POST") {
        try {
            const body = await req.json();
            rawPhone = body.phone || body.mobile || "";
        } catch {
            rawPhone = "";
        }
    } else {
        const url = new URL(req.url);
        rawPhone = url.searchParams.get("phone") || url.searchParams.get("mobile") || "";
    }

    if (!rawPhone || typeof rawPhone !== "string" || !rawPhone.trim()) {
        throw new ApiError("Phone number is required.", 400);
    }

    const digitsOnly = String(rawPhone).replace(/\D/g, "");
    const phoneDigits = digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;

    if (phoneDigits.length !== 10) {
        throw new ApiError("Please enter a valid 10-digit mobile number.", 400);
    }

    const existingUser = await db.user.findFirst({
        where: {
            OR: [
                { phone: phoneDigits },
                { phone: `+91${phoneDigits}` },
                { phone: `+91 ${phoneDigits}` },
                { phone: { contains: phoneDigits } }
            ]
        },
        select: { id: true, phone: true, role: true }
    });

    if (existingUser) {
        return {
            available: false,
            exists: true,
            phone: phoneDigits,
            message: "An account with this mobile number already exists. Please sign in or use a different mobile number."
        };
    }

    return {
        available: true,
        exists: false,
        phone: phoneDigits,
        message: "Mobile number is available and verified."
    };
};

