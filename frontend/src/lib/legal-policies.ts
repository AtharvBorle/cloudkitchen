// Auto-generated from official NeoCloudBites revised legal policy documents (October 2026).
// Do not modify legal clauses manually without updating the source legal packs.

export type LegalRole = "customer" | "rider" | "seller";

export interface LegalSubSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalPolicyDoc {
  slug: string;
  aliases: string[];
  title: string;
  shortTitle: string;
  description: string;
  effectiveDate: string;
  lastUpdated: string;
  role: LegalRole;
  sections: LegalSubSection[];
}

export const COMPANY_LEGAL_DETAILS = {
  entityName: "NeoCloudBites Private Limited",
  website: "https://neocloudbites.com/",
  email: "hello@neocloudbites.com",
  address:
    "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India",
  effectiveDate: "24 October 2026",
  lastUpdated: "27 October 2026",
} as const;

export const CUSTOMER_LEGAL_POLICIES: LegalPolicyDoc[] = [
  {
    "slug": "termsandcondition",
    "aliases": [
      "terms",
      "tc",
      "terms-and-conditions"
    ],
    "title": "Terms & Conditions - Customer App",
    "shortTitle": "Terms & Conditions",
    "description": "Terms governing access to and use of the NeoCloudBites Customer App, ordering, payments, and delivery.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Introduction and Acceptance",
        "paragraphs": [
          "These Terms & Conditions govern your access to and use of the NeoCloudBites Customer App and related services operated by NeoCloudBites Private Limited (\"NeoCloudBites\", \"Company\", \"we\", \"our\" or \"us\"). By creating an account, accessing the app, placing an order, or otherwise using the service, you agree to these Terms and the applicable policies made available through the app or website. If you do not agree, do not use the service.",
          "These Terms explain how customers may use the Customer App. The Privacy Policy, Cancellation & Refund Policy, Delivery Policy, Food Safety & Allergen Disclaimer, Cash-on-Delivery Policy, and Account Deletion & Data Rights Policy provide additional information on those subjects."
        ]
      },
      {
        "heading": "2. Nature of the Platform",
        "paragraphs": [
          "NeoCloudBites provides technology that enables customers to discover participating cloud kitchens, bakeries, home-based food businesses, and other food sellers, view available listings, place orders, receive order-status information, and contact support. The exact features available may vary by app version, seller, location, and service availability.",
          "NeoCloudBites provides the technology that connects customers with independent food sellers. The relevant seller prepares and supplies the food and fulfils accepted orders. NeoCloudBites provides the app, order and payment-status functions, notifications, and support coordination."
        ]
      },
      {
        "heading": "3. Customer Account and Information",
        "paragraphs": [
          "You must provide accurate and current information required to create or use your account, including valid contact details and delivery information where applicable. You are responsible for keeping your credentials confidential, using the account lawfully, and reporting suspected unauthorised access through support.",
          "You must not impersonate another person, create an account through fraudulent means, interfere with the app, bypass security measures, or use the service to harass, threaten, defraud, or harm another person. We may review reports or account activity relating to misuse and restrict access when our platform rules are breached. Contact support if you believe a restriction was applied in error."
        ]
      },
      {
        "heading": "4. Browsing, Listings and Prices",
        "paragraphs": [
          "Product names, descriptions, photographs, ingredients, portion information, prices, availability, and dietary or allergen statements are provided primarily by the seller. The seller is responsible for keeping this information accurate and current. Images help identify items but may not show every variation in presentation or packaging.",
          "Each seller sets the prices for its food items and may change them for future orders. The price and any charges shown at checkout apply to the order you place. Changes to a seller’s prices do not change an order already placed."
        ]
      },
      {
        "heading": "5. Placing and Confirming Orders",
        "paragraphs": [
          "An order request is not necessarily accepted immediately upon submission. The seller has five minutes from the recorded order-placement time to confirm the order. If the system does not record seller confirmation within that period, the order will be automatically cancelled and the customer will be notified through an available platform mechanism.",
          "You may cancel an order through the app until the seller confirms it. After confirmation, cancellation requests are handled under the Cancellation & Refund Policy. Please check the order details, delivery information, and total before placing the order."
        ]
      },
      {
        "heading": "6. Payments",
        "paragraphs": [
          "The payment methods available to you will be displayed during checkout. Where online payment is supported, the transaction may be processed by a third-party payment service provider under that provider’s applicable terms and privacy practices. NeoCloudBites will not claim to store or directly process full payment-card data unless its actual technical arrangements support that claim.",
          "For cash-on-delivery (COD) orders, you must pay only the amount shown for the order to the seller or a rider expressly authorised by the seller. Do not pay undisclosed or unauthorised additional charges. If a payment status appears incorrect, keep the order reference and contact support."
        ]
      },
      {
        "heading": "7. Delivery and Handover",
        "paragraphs": [
          "Delivery is arranged by the relevant seller, either directly or through a rider appointed by that seller. Delivery estimates and status information are indicative and may change because of preparation time, availability, traffic, weather, address information, or other operational circumstances. The app currently does not provide live GPS-based rider tracking.",
          "You are responsible for entering a usable delivery address and contact information and remaining reasonably reachable for delivery-related communications. If a delivery fails, is materially delayed, or is incorrectly marked as delivered, report the issue promptly through support with the order reference and details."
        ]
      },
      {
        "heading": "8. Food Quality, Allergens and Seller Responsibility",
        "paragraphs": [
          "The seller is responsible for food preparation, ingredients, hygiene, storage, packaging, product quality, quantity, and required food-business licences. Customers with allergies, intolerances, or dietary requirements should read listing information carefully and contact the seller for clarification where needed. Food may be prepared in an environment where multiple ingredients are handled, and cross-contact may occur.",
          "If you believe an item is unsafe, contaminated, materially different from its listing, missing, or contains an undeclared allergen, stop consuming it and report the issue promptly. Seek medical assistance in an emergency. NeoCloudBites may review the order information, contact the seller, and take action under its platform policies."
        ]
      },
      {
        "heading": "9. Reviews, Messages and Acceptable Use",
        "paragraphs": [
          "Where the app allows reviews, ratings, messages, or support attachments, submissions should be truthful, relevant, lawful, and based on genuine experience. You must not submit defamatory, threatening, fraudulent, infringing, sexually exploitative, or otherwise unlawful content, or upload documents or images that you do not have authority to share.",
          "We may remove or restrict content that violates platform rules or raises safety, security, or dispute concerns. Contact support if you disagree with a content decision. We may keep relevant content while resolving a complaint or dispute."
        ]
      },
      {
        "heading": "10. Suspension, Closure and Service Changes",
        "paragraphs": [
          "We may temporarily restrict access to protect customers, sellers, riders, accounts, or the platform from fraud, security incidents, unauthorised use, or material policy breaches. Where reasonably appropriate, we will explain the restriction or provide a way to contact support.",
          "We may update, change, or discontinue app features for maintenance, safety, or business reasons. Important changes will be communicated through the app or website where relevant."
        ]
      },
      {
        "heading": "11. Intellectual Property",
        "paragraphs": [
          "The NeoCloudBites name, logo, software, interface, design and original platform materials are owned by or licensed to the Company. You may use the app for its intended personal purposes but may not copy, modify, distribute, reverse engineer, or commercially exploit protected materials except as permitted by law or with written authorisation.",
          "Ownership of customer content remains with the relevant rights holder. By submitting content for a review, support request, or other app feature, you grant the Company a limited, non-exclusive permission to host, reproduce, display and process it as reasonably necessary to provide the feature, respond to the request, protect the service, and meet legal obligations. This permission does not transfer ownership."
        ]
      },
      {
        "heading": "12. Service Availability",
        "paragraphs": [
          "App features and delivery estimates may be affected by seller information, connectivity, third-party services, and operational conditions. Temporary interruptions or errors may occur. Contact support if a problem affects your order or account."
        ]
      },
      {
        "heading": "13. Complaints and Governing Law",
        "paragraphs": [
          "For order, food, delivery, payment, account, or privacy concerns, use the Support Agent ticket system or email hello@neocloudbites.com. Include the order ID or account reference and describe the issue clearly. We will review the concern and share the next steps through the available support channel.",
          "These Terms are governed by the laws of India."
        ]
      },
      {
        "heading": "14. Contact",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  },
  {
    "slug": "privacypolicy",
    "aliases": [
      "privacy",
      "privacy-policy"
    ],
    "title": "Privacy Policy - Customer App",
    "shortTitle": "Privacy Policy",
    "description": "How NeoCloudBites collects, uses, stores, shares, protects, and deletes customer data.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Purpose and Scope",
        "paragraphs": [
          "This Privacy Policy explains how NeoCloudBites Private Limited collects, uses, stores, shares, protects and deletes information in connection with the NeoCloudBites Customer App and related support services. It applies to customer account and order activity processed by the Company. It should be read together with any just-in-time disclosure displayed when a feature requests a device permission or collects information in a way that may not be obvious to you.",
          "The Company does not sell customers’ personal data. Data may nevertheless be processed by service providers or shared with relevant participants when necessary to provide the service, comply with law, protect users, or resolve a transaction or complaint."
        ]
      },
      {
        "heading": "2. Information We May Collect",
        "paragraphs": [
          "Account and contact information may include your name, mobile number, email address, account identifier, login and authentication records, and communication preferences, depending on the registration method and available features.",
          "Order and service information may include items ordered, seller selected, order date and status, delivery address and instructions, payment method and status, cancellation or refund requests, complaint records, and customer support messages. Online payment details are handled through the payment provider’s payment process; the app records the payment and refund status needed to manage the order.",
          "Support content may include text, photographs, screenshots or documents you choose to send through the chatbot or support ticket. Technical information may include app version, device type, operating system, crash diagnostics, security logs, IP-related information and similar technical data where collected by the app, hosting provider or SDKs."
        ]
      },
      {
        "heading": "3. Information We Do Not Routinely Require",
        "paragraphs": [
          "Customers are not ordinarily required to upload identity documents, business licences or product photographs for platform approval. If you voluntarily send an image or document through the chatbot, it will be handled as support content and not automatically treated as a required identity-verification document.",
          "The app may request access to a device feature when that feature is needed, such as selecting or uploading an image through support. The purpose will be explained when the feature is used. You can manage device permissions through your device settings."
        ]
      },
      {
        "heading": "4. Purposes of Processing",
        "paragraphs": [
          "We use customer information to create and secure accounts; display sellers and listings; receive and manage orders; send order-status notifications; coordinate delivery; record payment and refund status; respond to support requests; address reports of fraud, abuse, security issues, or disputed transactions; and maintain reliable service and necessary records.",
          "Messages and attachments sent through the chatbot are processed to understand your request, provide or route a response, and keep a related support record. The service may use a third-party chatbot or support provider to perform these functions."
        ]
      },
      {
        "heading": "5. Sharing and Recipients",
        "paragraphs": [
          "Relevant order information may be shared with the selected seller so the seller can accept, prepare and fulfil the order. Delivery details reasonably needed to complete an assigned delivery may be shared with the seller-appointed rider. Payment status may be shared with the applicable payment service provider and relevant transaction participants.",
          "Depending on the features used, information may be processed by hosting, database, SMS, email, notification, analytics, security, customer-support, and chatbot providers that help operate the service. Information may also be provided to an authority when a valid legal request requires it.",
          "Sellers and riders must use customer information only for authorised order fulfilment, support and legal purposes. They must not sell it, copy it for unrelated purposes, or use contact details for unauthorised marketing or personal contact."
        ]
      },
      {
        "heading": "6. Payments and Refunds",
        "paragraphs": [
          "Where online payments are available, transaction processing may occur through an integrated payment provider. The provider may collect information under its own terms. The Company may receive transaction identifiers, amount, payment method category, status, and refund information needed to reconcile the order. For COD, the platform may record the order amount and payment status without physically holding the cash.",
          "For cancellation or refund requests, relevant order, payment and support records may be used to review eligibility, coordinate with the seller or payment provider, and communicate progress."
        ]
      },
      {
        "heading": "7. Security and Access Controls",
        "paragraphs": [
          "We use security measures designed to protect customer information, including access controls and safeguards for systems that store or transmit records. Access to account information and support records is limited to personnel and service providers who need it to perform their work.",
          "Keep your login credentials secure and report suspected unauthorised access through support. If we receive a security report, we will review it and take steps to protect affected accounts or systems."
        ]
      },
      {
        "heading": "8. Retention and Deletion",
        "paragraphs": [
          "We keep information for as long as needed to provide the service, manage orders and payments, respond to support requests, maintain security, resolve disputes, and keep required records. Different types of records may be kept for different periods.",
          "When an account is deleted, we delete or anonymise eligible personal data. We may retain order, payment, support, security, or dispute records for as long as they are needed for those purposes. Access to retained records is limited to the relevant purpose."
        ]
      },
      {
        "heading": "9. Rights and Requests",
        "paragraphs": [
          "You may ask us to access or correct information about you, request deletion of eligible information, withdraw consent where processing relies on consent, or raise a privacy complaint. Submit a request through app support or hello@neocloudbites.com.",
          "We may ask for information needed to confirm that you control the account. We will explain if we need additional information or if specific records must be retained."
        ]
      },
      {
        "heading": "10. Children",
        "paragraphs": [
          "The Customer App is not designed for children to create independent accounts. If you believe a child has submitted personal information through the app, contact hello@neocloudbites.com so we can review the request."
        ]
      },
      {
        "heading": "11. Changes and Contact",
        "paragraphs": [
          "We may update this Privacy Policy when app features or data practices change. The current version and update date will be available through the app or website.",
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  },
  {
    "slug": "cancellation-refund-policy",
    "aliases": [
      "cancellation-policy",
      "refund-policy",
      "cancellation"
    ],
    "title": "Cancellation & Refund Policy",
    "shortTitle": "Cancellation & Refunds",
    "description": "Rules for cancelling orders before/after seller confirmation, online payment refunds, COD rules, and complaints.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. General Principles",
        "paragraphs": [
          "This Policy explains how cancellation and refund requests are handled for orders placed through NeoCloudBites. The outcome depends on the order status, payment status, reason for the request, seller information, the payment provider’s process, and the terms shown when the order was placed."
        ]
      },
      {
        "heading": "2. Cancellation Before Confirmation",
        "paragraphs": [
          "Customers may cancel through the available app functionality until seller confirmation is recorded. The seller has five minutes from the recorded order-placement time to confirm the order. If no confirmation is recorded within that period, the system automatically cancels the order and the customer is notified through an available platform mechanism.",
          "An order automatically cancelled because it was not confirmed must not proceed under the normal preparation and delivery workflow. Any online payment associated with the cancelled order should be handled under the applicable payment process."
        ]
      },
      {
        "heading": "3. Cancellation After Confirmation",
        "paragraphs": [
          "After seller confirmation, you may request cancellation through the Support Agent ticket system. We review the request based on order status, whether preparation or dispatch has started, the reason for cancellation, and the information available."
        ]
      },
      {
        "heading": "4. Seller-Initiated Cancellation",
        "paragraphs": [
          "A seller may be unable to fulfil an order because an item is unavailable, the kitchen is closed, or an operational disruption occurs. The seller must update the order status promptly and cooperate with the cancellation and refund process. The platform may review repeated or unexplained cancellations and take action under its seller policies."
        ]
      },
      {
        "heading": "5. Online Payment Refunds",
        "paragraphs": [
          "Where an eligible online-paid order is cancelled or a refund is approved, the refund will be initiated through the applicable payment process. The time required for funds to reach the customer depends on the payment provider, payment instrument and bank. The platform will communicate the status information reasonably available to it and may provide a reference number where available."
        ]
      },
      {
        "heading": "6. COD Orders",
        "paragraphs": [
          "No COD payment is due for an order automatically cancelled before delivery. If cash was collected in error or a COD order later qualifies for a refund, raise a support ticket with the order ID and details. We may review the order record and coordinate with the seller and authorised rider."
        ]
      },
      {
        "heading": "7. Food and Delivery Complaints",
        "paragraphs": [
          "Report incorrect, missing, damaged, unsafe, contaminated, materially misdescribed, or undelivered items promptly. Include the order ID and describe the issue. Add photographs or other supporting information when available; if you do not have a photograph, explain what happened.",
          "The Company may request information reasonably necessary to assess a claim, coordinate with the seller, preserve relevant records, and determine an appropriate platform response. Serious food-safety concerns will be escalated as appropriate."
        ]
      },
      {
        "heading": "8. Complaint Assessment",
        "paragraphs": [
          "We review each food or order complaint based on the item, the order details, the issue reported, and the information provided by the customer and seller. A complaint is not rejected solely because the food was prepared to order or supplied by an independent seller."
        ]
      },
      {
        "heading": "9. Support and Records",
        "paragraphs": [
          "Submit a ticket through the Support Agent system or email hello@neocloudbites.com. Include your order ID, issue description, payment reference if relevant, and any supporting information you have. We may keep records needed to review the request and document its outcome."
        ]
      }
    ]
  },
  {
    "slug": "delivery-policy",
    "aliases": [
      "delivery-terms"
    ],
    "title": "Delivery Policy - Customer",
    "shortTitle": "Delivery Policy",
    "description": "Details on seller-arranged delivery, address accuracy, indicative estimates, delays, and handover safety.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Responsibility for Delivery",
        "paragraphs": [
          "Orders are delivered by the seller itself or through a rider appointed by the seller. The seller is responsible for arranging delivery, giving the rider necessary instructions, packaging food appropriately, and addressing rider-related operational issues. NeoCloudBites provides order and delivery-status technology and may help coordinate support."
        ]
      },
      {
        "heading": "2. Address and Customer Availability",
        "paragraphs": [
          "Customers should supply an accurate, complete delivery address and a working contact method. If instructions are necessary to locate the delivery point safely, include them in the fields provided. The customer should remain reasonably available for communications connected to an active delivery."
        ]
      },
      {
        "heading": "3. Status and Estimates",
        "paragraphs": [
          "The app may display statuses such as confirmed, preparing, ready for pickup, out for delivery, delayed, delivered, or cancelled, depending on the features enabled. Delivery estimates are indicative and are not guarantees of arrival at a precise time. The platform currently does not provide live GPS-based rider tracking."
        ]
      },
      {
        "heading": "4. Delays and Failed Delivery",
        "paragraphs": [
          "Delays may arise from food preparation, seller operations, traffic, weather, address problems, customer unavailability or other circumstances. If a delivery appears delayed or unsuccessful, contact support with the order reference. The Company may review available records and coordinate with the seller."
        ]
      },
      {
        "heading": "5. Incorrectly Marked Delivered Orders",
        "paragraphs": [
          "If the app shows an order as delivered but you have not received it, report the issue promptly. The Company may review the available order and status history, request relevant details, and coordinate with the seller or rider. The record will be assessed rather than presumed conclusive solely because a status was entered."
        ]
      },
      {
        "heading": "6. Delivery Charges",
        "paragraphs": [
          "Any delivery charge shown for your order will be included in the final order summary. Check the total before submitting your order and do not pay extra charges that were not shown or authorised."
        ]
      },
      {
        "heading": "7. Food Handover and Safety",
        "paragraphs": [
          "Customers should check the delivered order as reasonably practicable and report missing, damaged or materially incorrect items promptly. Sellers and riders are expected to use appropriate food handling and transport practices and comply with applicable requirements."
        ]
      },
      {
        "heading": "8. Support",
        "paragraphs": [
          "For delivery concerns, contact the Support Agent ticket system or hello@neocloudbites.com, and include your order ID and a clear description of the problem."
        ]
      }
    ]
  },
  {
    "slug": "food-safety",
    "aliases": [
      "food-safety-allergen",
      "allergen-disclaimer"
    ],
    "title": "Food Safety & Allergen Disclaimer",
    "shortTitle": "Food Safety & Allergens",
    "description": "Independent seller responsibilities, FSSAI licensing, allergen/cross-contact notices, and safety reporting.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Independent Food Sellers",
        "paragraphs": [
          "Food listed through NeoCloudBites is prepared and supplied by the relevant participating seller unless the app expressly states otherwise. The seller is responsible for sourcing, ingredients, preparation, cooking, storage, hygiene, packaging, product quality, portion information, and compliance with applicable food-safety law."
        ]
      },
      {
        "heading": "2. Seller Licences and Listing Information",
        "paragraphs": [
          "Sellers must hold and maintain the food-business registration or licence applicable to their activities, including applicable FSSAI requirements, and must provide accurate information to the platform. Sellers must maintain current product descriptions and disclosures and promptly correct information that becomes inaccurate."
        ]
      },
      {
        "heading": "3. Ingredients and Allergens",
        "paragraphs": [
          "Sellers must provide the ingredient and allergen information required for their products and must not make unsupported claims such as “allergen-free” or other health or dietary representations. Customers with allergies, intolerances, religious, or other dietary restrictions should review the listing and contact the seller for clarification before ordering when needed.",
          "Food may be prepared in kitchens that handle multiple ingredients. Cross-contact can occur. Listing information may not answer every question about manufacturing or preparation conditions, so customers with severe allergies should make an informed decision and seek clarification."
        ]
      },
      {
        "heading": "4. Reporting Safety Issues",
        "paragraphs": [
          "Promptly report suspected contamination, foreign objects, undeclared allergens, spoilage, or illness potentially associated with food. Keep the order reference and any relevant information, and seek medical attention if needed."
        ]
      },
      {
        "heading": "5. Review and Platform Action",
        "paragraphs": [
          "We may review order information, request supporting details, contact the seller, and restrict a listing or take other action under our platform policies. Reports about an independent seller can still be raised through NeoCloudBites support."
        ]
      },
      {
        "heading": "6. Role of NeoCloudBites",
        "paragraphs": [
          "NeoCloudBites provides technology that connects customers and sellers. The seller prepares the food and is responsible for its ingredients, preparation, packaging, and product information. NeoCloudBites does not ordinarily prepare or inspect each item before dispatch."
        ]
      },
      {
        "heading": "7. Seller Requirements",
        "paragraphs": [
          "Sellers must maintain the food-business licences and registrations required for their operations. NeoCloudBites may request proof of required information and remove listings when that information is missing or there are safety concerns."
        ]
      }
    ]
  },
  {
    "slug": "cod-policy",
    "aliases": [
      "cash-on-delivery-policy",
      "cod"
    ],
    "title": "Cash-On-Delivery Policy - Customer",
    "shortTitle": "COD Policy",
    "description": "Availability, authorised collection, receipts, cancelled COD rules, and dispute handling.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Availability and Amount Due",
        "paragraphs": [
          "Cash-on-delivery is available only when the option appears at checkout. Pay the amount shown in the final order summary. If the order amount or payment status appears incorrect, contact support before handing over cash where possible."
        ]
      },
      {
        "heading": "2. Authorised Collection",
        "paragraphs": [
          "For COD orders, customers must pay the displayed amount to the seller or a rider authorised by that seller. Do not pay an additional amount unless it is legitimately applicable, disclosed, and authorised. If uncertain, verify the amount shown in the app or contact the seller or support through an authorised channel."
        ]
      },
      {
        "heading": "3. Payment Confirmation",
        "paragraphs": [
          "Where available, the app may record a COD payment status. Customers should keep any receipt or other confirmation provided. A recorded status may assist review but does not alone establish every detail of physical handover."
        ]
      },
      {
        "heading": "4. Cancelled Orders",
        "paragraphs": [
          "COD must not be collected for an order automatically cancelled because the seller failed to confirm it within five minutes. If cash was collected in error, the seller and authorised rider must work with the customer to correct the payment record and return any amount collected in error."
        ]
      },
      {
        "heading": "5. Disputes and Support",
        "paragraphs": [
          "If the amount collected differs from the order total, a payment is recorded incorrectly, or a refund is due, raise a support ticket and provide the order ID and details. The Company may review available records and coordinate with the seller and rider, as applicable."
        ]
      },
      {
        "heading": "6. Platform Role",
        "paragraphs": [
          "NeoCloudBites provides order and payment-status functionality but does not physically collect or hold COD cash. Cash collection and settlement take place between the customer, seller, and any rider authorised by the seller."
        ]
      }
    ]
  },
  {
    "slug": "account-deletion",
    "aliases": [
      "data-rights",
      "delete-account"
    ],
    "title": "Account Deletion & Data Rights - Customer",
    "shortTitle": "Account Deletion & Rights",
    "description": "Direct account deletion in Settings, 30-day recovery period, data covered, and retention exceptions.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Direct Deletion",
        "paragraphs": [
          "You can request account deletion directly in Customer App Settings. No seller, rider, or platform administrator approval is required. If you cannot access the app or the in-app option is unavailable, use the account-deletion page on the NeoCloudBites website or email hello@neocloudbites.com. You do not need to reinstall the app to submit a request."
        ]
      },
      {
        "heading": "2. Verification and Confirmation",
        "paragraphs": [
          "The Company may perform proportionate verification to protect against unauthorised deletion. The process should not demand unnecessary documents or create avoidable barriers. The customer should receive a confirmation or reference for the request and information about the expected handling timeline."
        ]
      },
      {
        "heading": "3. Processing Period and Recovery",
        "paragraphs": [
          "After a deletion request is verified, the account enters a 30-day soft-deletion period. During this period, the account may be recoverable. If you log in during the period, the deletion request is cancelled automatically. If you still want to delete the account, submit a new request. At the end of the period, we delete or anonymise eligible account data and retain only records needed for transactions, security, disputes, or recordkeeping."
        ]
      },
      {
        "heading": "4. Data Covered",
        "paragraphs": [
          "Your deletion request covers personal information associated with the customer account, including account details, saved addresses, preferences, support data, and related data held by service providers. We delete or anonymise eligible information from active systems as part of account deletion."
        ]
      },
      {
        "heading": "5. Order and Payment Records",
        "paragraphs": [
          "We may retain order, payment, refund, tax, accounting, complaint, security, and dispute records when needed for those purposes. Retained information is limited to what is needed and removed when it is no longer required."
        ]
      },
      {
        "heading": "6. Chatbot Images and Documents",
        "paragraphs": [
          "Customers are not ordinarily required to upload identity or business documents for account approval. If you send an image, screenshot, or document through the chatbot, it is handled as support content. We delete or anonymise eligible copies with the relevant account data, except where an attachment is still needed to resolve an open complaint, safety issue, security matter, or recordkeeping requirement."
        ]
      },
      {
        "heading": "7. External Providers and Backups",
        "paragraphs": [
          "We ask service providers that process customer data for us to delete or anonymise eligible copies. Backup copies may remain until the normal backup cycle expires; access to those copies is restricted while they remain. We do not use backups as a reason to keep account data indefinitely."
        ]
      },
      {
        "heading": "8. Other Data Rights",
        "paragraphs": [
          "You may also ask us to correct your information, request access to eligible information, or raise a privacy complaint by contacting support or hello@neocloudbites.com. Deleting your account does not prevent you from raising a concern about earlier processing."
        ]
      }
    ]
  },
  {
    "slug": "contact-grievance",
    "aliases": [
      "contact",
      "grievance",
      "privacy-complaints"
    ],
    "title": "Contact, Grievance & Privacy Complaints",
    "shortTitle": "Contact & Grievance",
    "description": "Support channels, privacy complaints handling, and official legal entity contact information.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Support Channels",
        "paragraphs": [
          "You can raise a support ticket through the Support Agent system or email hello@neocloudbites.com. Include your order ID or account reference and describe the issue clearly."
        ]
      },
      {
        "heading": "2. Information to Include",
        "paragraphs": [
          "Include your order ID or account reference, a clear description of the problem, relevant dates, and supporting information where available. Do not send more personal information than is reasonably necessary to explain the issue."
        ]
      },
      {
        "heading": "3. Review and Communication",
        "paragraphs": [
          "We review complaints and may refer food, fulfilment, or listing issues to the relevant seller for a response. We will communicate the outcome or next steps through the available support channel."
        ]
      },
      {
        "heading": "4. Privacy and Deletion Complaints",
        "paragraphs": [
          "For account access, personal data, chatbot attachments, deletion, correction, or consent requests, contact support or email hello@neocloudbites.com. We may ask for information needed to verify your account and understand the request."
        ]
      },
      {
        "heading": "5. Contact Details",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  },
  {
    "slug": "intellectual-property",
    "aliases": [
      "ip-policy",
      "user-content-policy"
    ],
    "title": "Intellectual Property & User Content Policy",
    "shortTitle": "Intellectual Property",
    "description": "Ownership of platform materials, customer review/photo permissions, content standards, and reporting.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Platform Materials",
        "paragraphs": [
          "The NeoCloudBites name, logo, software, interface, design and original platform content are owned by or licensed to the Company. Except as permitted by law or written authorisation, users must not reproduce, modify, distribute, reverse engineer or commercially exploit protected materials."
        ]
      },
      {
        "heading": "2. Customer Content",
        "paragraphs": [
          "You retain ownership of reviews, photographs, messages, and other content you own. By submitting content to an app feature, you allow NeoCloudBites to host, display, and process it as needed to provide that feature, respond to support, protect the service, and maintain records about a specific complaint. This permission does not transfer ownership."
        ]
      },
      {
        "heading": "3. Content Standards",
        "paragraphs": [
          "Submit genuine and non-misleading content. Do not impersonate another person, infringe another person’s rights, post defamatory or threatening material, or upload documents or images you are not authorised to share."
        ]
      },
      {
        "heading": "4. Use of Chatbot Attachments",
        "paragraphs": [
          "Attachments submitted through support may be viewed by authorised support personnel and processed by technology or service providers used to respond to the request. Please avoid uploading unrelated sensitive information."
        ]
      },
      {
        "heading": "5. Reporting Infringement",
        "paragraphs": [
          "A rights holder may contact hello@neocloudbites.com or use the Support Agent ticket system. The report should identify the content, explain the rights claimed, provide reasonably available supporting evidence, and include contact information."
        ]
      },
      {
        "heading": "6. Review and Action",
        "paragraphs": [
          "We may ask for clarification, restrict reported content, or suspend access when the available information shows a serious or repeated breach of platform rules. If you believe a decision was made in error, contact support."
        ]
      },
      {
        "heading": "7. Contact",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "hello@neocloudbites.com"
        ]
      }
    ]
  },
  {
    "slug": "about",
    "aliases": [
      "about-us",
      "legal-entity"
    ],
    "title": "About NeoCloudBites & Legal Entity Details",
    "shortTitle": "About NeoCloudBites",
    "description": "Information about NeoCloudBites Private Limited, platform role, corporate address, and policy scope.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "About the Platform",
        "paragraphs": [
          "NeoCloudBites is a digital technology platform operated by NeoCloudBites Private Limited. It is designed to connect customers with independent cloud kitchens, bakeries, home-based food businesses and participating food sellers. Customers can view available listings, place orders, receive order-status information and contact support through available functionality. Sellers independently manage food preparation, listing accuracy, product quality, inventory and fulfilment."
        ]
      },
      {
        "heading": "Legal Entity and Contact",
        "paragraphs": [
          "Legal entity: NeoCloudBites Private Limited",
          "Website: https://neocloudbites.com/",
          "Official contact email: hello@neocloudbites.com",
          "Address: Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      },
      {
        "heading": "Where These Policies Apply",
        "paragraphs": [
          "These policies describe services provided by NeoCloudBites Private Limited and apply to use of the platform in India."
        ]
      }
    ]
  },
  {
    "slug": "cookie-policy",
    "aliases": [
      "cookies",
      "cookie"
    ],
    "title": "Cookie & Similar Technology Policy",
    "shortTitle": "Cookie Policy",
    "description": "Use of cookies and similar technologies for sessions, security, preferences, and performance.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "customer",
    "sections": [
      {
        "heading": "1. Scope",
        "paragraphs": [
          "This Policy covers cookies and similar technologies used on the NeoCloudBites website and embedded web components. Data collected by the mobile app is described in the Customer App Privacy Policy."
        ]
      },
      {
        "heading": "2. What Cookies Do",
        "paragraphs": [
          "Cookies and similar technologies support sessions, authentication, security, preferences, accessibility settings, and service performance. Where analytics or non-essential cookies are used, the website will provide information about them and any available choices."
        ]
      },
      {
        "heading": "3. User Choices and Third Parties",
        "paragraphs": [
          "You may manage cookies through your browser settings and any preference controls shown on the website. Third-party services integrated into website features may also use their own cookies or similar technologies."
        ]
      },
      {
        "heading": "4. Contact",
        "paragraphs": [
          "For questions, contact hello@neocloudbites.com."
        ]
      }
    ]
  }
];

export const RIDER_LEGAL_POLICIES: LegalPolicyDoc[] = [
  {
    "slug": "termsandcondition",
    "aliases": [
      "terms",
      "tc",
      "rider-terms",
      "terms-and-conditions"
    ],
    "title": "Rider Terms & Conditions",
    "shortTitle": "Rider Terms & Conditions",
    "description": "Terms governing use of the NeoCloudBites Rider Portal & App for seller-authorised deliveries.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Purpose and Acceptance",
        "paragraphs": [
          "These Terms govern use of the NeoCloudBites Rider App by an individual authorised by a participating seller to perform deliveries. By creating or using a rider account or accepting an assignment, the Rider agrees to these Terms and relevant app policies. If the Rider does not agree, the Rider should not accept assignments through the service."
        ]
      },
      {
        "heading": "2. Operational Relationship",
        "paragraphs": [
          "The Seller appoints and manages the Rider for delivery operations. A Rider App account does not by itself make the Rider an employee of NeoCloudBites Private Limited. The Rider and Seller should agree separately on payment, schedules, cash handling, and other working arrangements."
        ]
      },
      {
        "heading": "3. Account Accuracy and Security",
        "paragraphs": [
          "The Rider must provide accurate contact and account information, keep credentials confidential, use only authorised access, and promptly report suspected unauthorised account use. The Rider must not impersonate another person, share access with an unauthorised person, manipulate order status, or bypass platform security."
        ]
      },
      {
        "heading": "4. Assignment and Order Handling",
        "paragraphs": [
          "The Rider must accept and perform only authorised delivery assignments; collect the correct order; follow lawful handling and delivery instructions; protect food from avoidable damage or contamination; and accurately update the status of each assignment. If an order is missing, damaged, incorrect or cancelled, the Rider should report the issue to the seller promptly rather than misrepresenting the status."
        ]
      },
      {
        "heading": "5. Customer Information",
        "paragraphs": [
          "Customer name, address, phone number, order details and delivery instructions may be used only to complete the assigned delivery and authorised related communications. The Rider must not copy, sell, disclose, photograph for unrelated reasons, retain or use customer information for personal contact or independent marketing. When the information is no longer needed for the assignment, it must be securely handled and not kept on personal devices without a valid authorised purpose."
        ]
      },
      {
        "heading": "6. COD and Settlement",
        "paragraphs": [
          "The Rider may collect COD only where the seller has authorised the Rider. The Rider must collect the correct amount, record payment status accurately, keep funds secure and hand over funds according to the agreed seller-rider arrangement. The Rider should retain agreed evidence of cash handover or transfer and promptly report discrepancies. The platform does not guarantee settlement or recovery of unremitted cash."
        ]
      },
      {
        "heading": "7. Safety Requirements",
        "paragraphs": [
          "The Rider must follow traffic rules and meet vehicle registration, driving licence, insurance, and other requirements for the delivery activity. Do not drive while impaired, recklessly, or in conditions that create an unreasonable risk. No platform instruction authorises unsafe driving."
        ]
      },
      {
        "heading": "8. Delays, Statuses and Tracking",
        "paragraphs": [
          "The app supports order-status updates and may allow a Rider to adjust the delivery estimate when a delay occurs. These updates are estimates, not guarantees. NeoCloudBites does not currently provide live GPS-based rider tracking."
        ]
      },
      {
        "heading": "9. Incidents and Complaints",
        "paragraphs": [
          "The Rider must promptly tell the seller about accidents, threats, missing orders, delivery failures, customer complaints, cash discrepancies or suspected fraud. The Rider should cooperate with reasonable requests for information about the incident, preserve relevant records, and avoid disclosing unnecessary customer information. Emergencies should be reported to appropriate emergency services where needed."
        ]
      },
      {
        "heading": "10. Suspension and Termination",
        "paragraphs": [
          "The Seller may end a Rider’s assignment authority when the operational relationship ends. NeoCloudBites may restrict access for fraud, security issues, unsafe activity, unauthorised use, or material policy breaches. On closure, outstanding deliveries and COD must be reconciled and customer information securely handled."
        ]
      },
      {
        "heading": "11. Contact and Governing Law",
        "paragraphs": [
          "For platform support, contact the Support Agent system or hello@neocloudbites.com. These Terms are governed by the laws of India."
        ]
      }
    ]
  },
  {
    "slug": "privacypolicy",
    "aliases": [
      "privacy",
      "privacy-policy"
    ],
    "title": "Privacy Policy - Rider App",
    "shortTitle": "Rider Privacy Policy",
    "description": "How NeoCloudBites handles rider account, operational, technical, and support attachment data.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Purpose and Scope",
        "paragraphs": [
          "This Policy explains how NeoCloudBites Private Limited handles information relating to Rider App accounts and delivery operations. Riders may be appointed by sellers, and the seller may separately keep information needed to verify and manage the rider relationship. This Policy describes information handled by the platform and should not be read as a complete notice of every separate seller record."
        ]
      },
      {
        "heading": "2. Information We May Collect",
        "paragraphs": [
          "Account and contact information may include name, mobile number, email address where provided, account identifiers, authentication records and communications needed to operate the rider account.",
          "Operational information may include delivery assignments, order references, status updates, timestamps, incident reports, COD status or settlement-related records available to the platform, and support-ticket history.",
          "Technical information may include app version, device model, operating system, crash diagnostics, security logs, IP-related information and similar diagnostic details collected by the app, hosting provider or SDKs where implemented.",
          "Support content may include messages, screenshots, photographs or documents that the Rider voluntarily submits through the chatbot or support channel. Riders do not ordinarily need to upload documents or photos for platform approval through the Rider App, but seller-appointed verification may occur separately outside the platform app."
        ]
      },
      {
        "heading": "3. Location and Device Permissions",
        "paragraphs": [
          "NeoCloudBites does not currently provide live GPS-based rider tracking. If the app offers a feature that needs access to a device function, such as selecting or uploading an image through the chatbot, the purpose will be explained when the feature is used. You can manage device permissions through your device settings."
        ]
      },
      {
        "heading": "4. Purposes of Processing",
        "paragraphs": [
          "We use rider information to create and secure the account; associate the Rider with the relevant Seller; send delivery assignments; record order statuses; support COD and settlement reconciliation; respond to complaints; address reports of fraud or security issues; provide customer support; and maintain reliable service and necessary records.",
          "Messages and attachments sent through the chatbot are processed to understand your question, provide or route a response, and keep a related support record. The service may use a third-party chatbot or support provider to perform these functions."
        ]
      },
      {
        "heading": "5. Sharing and Access",
        "paragraphs": [
          "We share rider account or operational information with the Seller who appointed or manages the Rider when needed for assignments, deliveries, account association, settlement, or an incident involving an order. The Rider receives customer details only for an assigned delivery. Hosting, messaging, support, security, and chatbot providers may process information needed to provide their services. Information may also be provided to an authority when a valid legal request requires it.",
          "The Company does not sell rider personal data. Rider information is shared with the relevant Seller and service providers when needed for deliveries, account support, security, or settlement. Sellers must keep rider contact and verification information secure and use it only for the delivery arrangement."
        ]
      },
      {
        "heading": "6. Security and Incident Reporting",
        "paragraphs": [
          "The Company uses reasonable safeguards appropriate to the nature of the service. Riders should protect login credentials, lock personal devices, avoid sending account details to unauthorised people and report suspected account compromise, lost devices containing customer data, or an accidental disclosure promptly.",
          "If you suspect that your account or information has been exposed or misused, contact support promptly. We will review the report and take steps to protect affected accounts or systems. Please cooperate with reasonable steps needed to resolve the incident."
        ]
      },
      {
        "heading": "7. Retention and Deletion",
        "paragraphs": [
          "We keep rider information for as long as needed to manage the account, deliveries, COD or settlements, safety reports, complaints, and security. Different records, such as a profile, delivery status, complaint attachment, or accounting record, may have different retention periods.",
          "When a rider account is deleted, we delete or anonymise eligible personal data. We may retain delivery, accounting, COD, security, fraud-prevention, or dispute records for as long as they are needed for those purposes. Access to retained records is limited to the relevant purpose. The account deletion steps are described in the Rider Account Deletion & Data Rights Policy."
        ]
      },
      {
        "heading": "8. Rights and Requests",
        "paragraphs": [
          "You may request access to or correction of your information, request deletion of eligible information, withdraw consent where processing relies on consent, or raise a privacy complaint through support or hello@neocloudbites.com. Seller approval of operational closure does not decide your personal-data requests."
        ]
      },
      {
        "heading": "9. Third-Party Services",
        "paragraphs": [
          "The app uses service providers for functions such as hosting, notifications, technical diagnostics, messaging, support, or chatbot features where those services are enabled. When a provider processes your message or attachment, it does so to help deliver the relevant service."
        ]
      },
      {
        "heading": "10. Children and Eligibility",
        "paragraphs": [
          "To use the Rider App, you must meet the age, identity, vehicle, licence, insurance, and other eligibility requirements for your delivery arrangement."
        ]
      },
      {
        "heading": "11. Changes and Contact",
        "paragraphs": [
          "We may update this Policy when app features or data practices change. The current version and update date will be available through the app or website.",
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  },
  {
    "slug": "operational-agreement",
    "aliases": [
      "seller-rider-agreement",
      "rider-agreement"
    ],
    "title": "Seller-Rider Operational Agreement",
    "shortTitle": "Operational Agreement",
    "description": "Operational responsibilities, verification, customer data confidentiality, COD handover, and closure.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Parties and Scope",
        "paragraphs": [
          "This agreement describes the operational relationship between the Seller and the Rider appointed to deliver the Seller’s orders. It works alongside any separate written agreement covering payment, schedules, vehicle use, insurance, or other working arrangements. A Rider App account does not by itself make the Rider an employee of NeoCloudBites."
        ]
      },
      {
        "heading": "2. Appointment and Verification",
        "paragraphs": [
          "The Seller decides whether to appoint the Rider and checks the identity, contact details, suitability, and documents needed for the delivery arrangement. The Seller should collect only information needed for that purpose, protect it, limit access, and keep it only as long as needed.",
          "The Seller must give order information and COD collection access only to Riders it has authorised. When an appointment ends, the Seller must remove the Rider’s access to seller systems and new assignments."
        ]
      },
      {
        "heading": "3. Information Provided for Deliveries",
        "paragraphs": [
          "The Seller should provide the Rider with only the order information reasonably needed to collect and deliver the food, including the order reference, items or package identifier, delivery address, contact instructions and special handling notes where relevant. The Seller should not share unrelated customer history or unnecessary personal details."
        ]
      },
      {
        "heading": "4. Rider Duties",
        "paragraphs": [
          "The Rider must check the order reference, collect the correct package, handle it responsibly, follow lawful instructions and record each delivery status accurately. The Rider must not leave a package in an unsafe or unauthorised location without following the applicable instructions or contacting the Seller."
        ]
      },
      {
        "heading": "5. Customer Data Confidentiality",
        "paragraphs": [
          "The Rider may use a customer’s contact or address information only for the assigned delivery and authorised communication. The Rider must not save contacts for unrelated use, share customer details with unauthorised persons, take screenshots for personal reasons, market to the customer independently, or retain details after the operational purpose ends.",
          "The Seller must also protect customer information in its systems and ensure that any rider access is role-limited. Both parties should promptly report suspected loss, unauthorised disclosure or misuse."
        ]
      },
      {
        "heading": "6. COD Collection and Reconciliation",
        "paragraphs": [
          "The Seller must clearly authorise whether the Rider may collect COD and the amount to collect for each order. The parties should document the agreed collection process, handover method, settlement frequency and deadlines, proof of handover, order-level records, treatment of shortages and disputes, and escalation path.",
          "The Rider must keep collected funds secure and remit them as agreed. The Seller is responsible for reconciling collections and managing outstanding balances. Platform order and payment-status records may assist with review but do not necessarily prove physical cash handover."
        ]
      },
      {
        "heading": "7. Safety and Incidents",
        "paragraphs": [
          "The Rider must follow road-safety and vehicle requirements for the delivery activity and must not perform unsafe deliveries. The Seller must not direct the Rider to break traffic rules or ignore safety. Both parties should promptly report accidents, suspected fraud, damaged or missing orders, customer complaints, delivery failures, and cash discrepancies."
        ]
      },
      {
        "heading": "8. Account Closure or End of Appointment",
        "paragraphs": [
          "When the Seller-Rider arrangement ends, the parties should resolve or document active deliveries, transfer assignment responsibilities, reconcile COD and other agreed balances, return seller property, remove access and securely handle customer information. Any unresolved dispute should be documented and escalated through the agreed process."
        ]
      },
      {
        "heading": "9. Rider Account Deletion Request",
        "paragraphs": [
          "The Rider may request deletion directly through Rider App Settings. The platform sends the request to the associated Seller for operational review of assignments and settlements. The Seller should approve operational closure when matters are resolved or documented. The Seller’s review must not be used to prevent a Rider from submitting a deletion request or exercising applicable personal-data rights. If the Seller does not respond within the platform’s defined review period, the request must be escalated through an alternative process."
        ]
      },
      {
        "heading": "10. Disputes and Contact",
        "paragraphs": [
          "The Seller and Rider should first use their agreed operational escalation process. For platform-related technical support, contact the Support Agent system or hello@neocloudbites.com. This agreement is governed by the laws of India."
        ]
      }
    ]
  },
  {
    "slug": "delivery-safety",
    "aliases": [
      "safety-policy",
      "delivery-responsibilities"
    ],
    "title": "Rider Delivery Responsibilities & Safety Policy",
    "shortTitle": "Delivery & Safety Policy",
    "description": "Order collection, safe food handling, accurate statuses, road safety, and emergency reporting.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Order Collection",
        "paragraphs": [
          "The Rider must verify the order reference and collect the correct order from the Seller. Missing, damaged, incorrectly labelled or mismatched orders must be reported to the Seller before delivery where reasonably practicable. The Rider must not intentionally substitute, open or tamper with sealed food items. If an item appears damaged or unsafe, the Rider must contact the Seller before proceeding with delivery."
        ]
      },
      {
        "heading": "2. Food Handling",
        "paragraphs": [
          "The Rider should transport food in a way that avoids contamination, unnecessary damage, spillage and preventable exposure to unsafe conditions. Any seller-provided packaging or handling instruction relevant to safety should be followed unless it conflicts with law or immediate safety needs. Serious packaging or safety concerns should be reported to the Seller promptly."
        ]
      },
      {
        "heading": "3. Delivery Communication",
        "paragraphs": [
          "Use customer information only for the active delivery. Keep communication respectful, limited to delivery needs, and consistent with the instructions provided. Do not contact customers after the delivery for personal, advertising or unrelated purposes."
        ]
      },
      {
        "heading": "4. Accurate Status Updates",
        "paragraphs": [
          "Record statuses truthfully and promptly. Do not mark an order delivered before handover, falsely record a failed delivery, or use status functions to conceal a delay. Where the app allows a five- or ten-minute delay adjustment, use it only when appropriate and treat it as an estimate update, not a guaranteed arrival time."
        ]
      },
      {
        "heading": "5. Road and Personal Safety",
        "paragraphs": [
          "Follow traffic rules, use required protective gear, maintain a roadworthy vehicle and the necessary documents, and do not drive while impaired or in unsafe conditions. Do not use a phone while driving in a way that creates a hazard. If a delivery cannot be completed safely, contact the Seller and follow a safe procedure."
        ]
      },
      {
        "heading": "6. COD and Property",
        "paragraphs": [
          "Collect COD only when authorised, verify the displayed amount, keep funds secure and maintain records under the agreed process. Do not collect money for an automatically cancelled order or demand unauthorised additional charges. Return or reconcile seller property, cash and related records when required."
        ]
      },
      {
        "heading": "7. Incidents and Emergencies",
        "paragraphs": [
          "Promptly report accidents, threats, missing orders, suspicious conduct, cash discrepancies, damaged goods, delivery failures and complaints. In emergencies, seek appropriate assistance from emergency services. Provide the Seller and platform with accurate information needed to review and resolve the incident."
        ]
      },
      {
        "heading": "8. Customer Data After Delivery",
        "paragraphs": [
          "After an assignment ends, do not keep customer addresses or contact details on a personal device unless the Seller has authorised retention for a specific unresolved issue. Protect any retained information and delete it when it is no longer needed."
        ]
      },
      {
        "heading": "9. Review and Corrective Action",
        "paragraphs": [
          "The Seller or NeoCloudBites may review reported incidents and relevant delivery records. The Rider must cooperate honestly and provide clarifying information when requested. If the review identifies a breach of these Terms or the relevant platform rules, NeoCloudBites may restrict Rider App access, and the Seller may end the delivery assignment."
        ]
      },
      {
        "heading": "10. Platform Capability Notice",
        "paragraphs": [
          "NeoCloudBites provides order-status updates but does not currently offer live GPS-based rider tracking. Delivery statuses and estimates shown in the app are not live location tracking."
        ]
      }
    ]
  },
  {
    "slug": "cod-policy",
    "aliases": [
      "cod-settlement",
      "cod"
    ],
    "title": "COD Collection & Settlement Policy - Rider",
    "shortTitle": "COD Settlement Policy",
    "description": "Authorised COD collection, secure fund handling, seller settlement, and discrepancy reporting.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Authority to Collect",
        "paragraphs": [
          "The Rider may collect cash-on-delivery payment only when the relevant Seller has authorised the Rider for that transaction or delivery. The Rider must not assume that having a Rider App account by itself grants COD collection authority."
        ]
      },
      {
        "heading": "2. Correct Amount and Record",
        "paragraphs": [
          "The Rider must collect only the amount displayed for the order, unless the Seller has expressly authorised a different amount through the ordering process. The Rider must record payment status accurately and provide the agreed confirmation or receipt. The Rider must not request undisclosed additional charges."
        ]
      },
      {
        "heading": "3. Secure Handling",
        "paragraphs": [
          "Keep collected cash secure and separate from unrelated personal funds where practicable. Do not use, lend, spend or transfer collected money for an unrelated purpose. Report any loss, theft, shortage or discrepancy promptly and preserve the relevant order information."
        ]
      },
      {
        "heading": "4. Settlement Process",
        "paragraphs": [
          "The Rider and Seller should agree in writing on the time and method for handing over cash or making a permitted transfer, what evidence records completion, how order-level totals are reconciled, and what steps apply to disputes. The Rider should follow the agreed process and retain the relevant confirmation."
        ]
      },
      {
        "heading": "5. Cancelled or Disputed Orders",
        "paragraphs": [
          "COD must not be collected for an order automatically cancelled because the Seller failed to confirm it within five minutes. If money is collected in error, notify the Seller immediately and work with the Seller to correct the record and return the amount collected in error."
        ]
      },
      {
        "heading": "6. Platform Role and Evidence",
        "paragraphs": [
          "The platform may maintain order references and recorded payment statuses. Such records can assist an inquiry but do not independently prove physical cash handover unless that handover was actually recorded and verified. The platform does not guarantee that a Seller will recover unremitted cash."
        ]
      },
      {
        "heading": "7. Discrepancies and Complaints",
        "paragraphs": [
          "Report settlement differences, missing cash, customer disputes or inaccurate status records promptly to the Seller. Where technical records are needed, use the Support Agent system and provide the relevant order reference."
        ]
      },
      {
        "heading": "8. Contact",
        "paragraphs": [
          "Platform support: hello@neocloudbites.com",
          "Support: Support Agent ticket system"
        ]
      }
    ]
  },
  {
    "slug": "account-deletion",
    "aliases": [
      "data-rights",
      "delete-account"
    ],
    "title": "Rider Account Deletion & Data Rights",
    "shortTitle": "Account Deletion & Rights",
    "description": "Direct deletion request, seller operational closure review, 30-day recovery window, and data rights.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Right to Submit a Request",
        "paragraphs": [
          "You can request account deletion directly in Rider App Settings. If you cannot access the app or the in-app option is unavailable, use the account-deletion page on the NeoCloudBites website or email hello@neocloudbites.com. You do not need to reinstall the app to submit a request."
        ]
      },
      {
        "heading": "2. Seller Operational Review",
        "paragraphs": [
          "Once submitted, the request is forwarded to the Seller associated with the Rider account for operational closure review. The Seller may check active or incomplete deliveries, orders or property that need to be returned, outstanding COD collections, documented settlement discrepancies and any other directly relevant operational matter. This review concerns operational closure only and does not determine the Rider’s separate requests concerning personal data."
        ]
      },
      {
        "heading": "3. Approving Operational Closure",
        "paragraphs": [
          "The Seller may approve operational closure when outstanding delivery responsibilities are completed or documented. While the request is pending, new delivery assignments may be paused. Any current delivery must be completed or safely reassigned."
        ]
      },
      {
        "heading": "4. No Indefinite Pending Requests",
        "paragraphs": [
          "If the Seller does not respond within the review period shown in the app, or disputes the request, the Rider may contact NeoCloudBites support for escalation. A Seller’s review concerns the delivery arrangement and does not give the Seller ownership of the Rider’s personal information or control over the Rider’s separate privacy requests."
        ]
      },
      {
        "heading": "5. Soft-Deletion Timeline",
        "paragraphs": [
          "After the Seller approves operational closure and the request is verified, the Rider account enters a 30-day soft-deletion period. During this period, the account may be recoverable. If the Rider logs in, the request is cancelled automatically and a new request is required if deletion is still desired. At the end of the period, eligible account information is deleted or anonymised, while records needed for deliveries, COD, disputes, security, or recordkeeping may be retained."
        ]
      },
      {
        "heading": "6. Rider Data Covered",
        "paragraphs": [
          "The request covers rider profile and contact details, authentication information, delivery assignments and statuses, support communications, chatbot attachments, and other personal data associated with the Rider account. We delete or anonymise eligible information from our active systems and request deletion from service providers that process it for us."
        ]
      },
      {
        "heading": "7. Chatbot Attachments",
        "paragraphs": [
          "Riders do not ordinarily upload identity or business documents for platform approval through the Rider App. You may choose to send photographs, screenshots, or documents through the chatbot for support, troubleshooting, or incident reporting. We use these attachments to handle the request and delete or anonymise them when no longer needed, except while they are needed for an open complaint, safety issue, security matter, fraud prevention, or dispute."
        ]
      },
      {
        "heading": "8. Records We May Keep",
        "paragraphs": [
          "We may retain records needed for COD reconciliation, accounting, security, fraud prevention, unresolved disputes, legal claims, or regulatory records. We limit access to the people who need those records and delete them when they are no longer needed."
        ]
      },
      {
        "heading": "9. Rights and Contact",
        "paragraphs": [
          "You may request access to or correction of your information, deletion of eligible information, withdrawal of consent where processing relies on consent, or help with a privacy complaint. Contact hello@neocloudbites.com or the Support Agent ticket system."
        ]
      }
    ]
  },
  {
    "slug": "chatbot-support-policy",
    "aliases": [
      "support-data",
      "chatbot-attachments"
    ],
    "title": "Chatbot Attachments & Support Data Handling - Rider",
    "shortTitle": "Chatbot & Support Data",
    "description": "How support tickets, screenshots, and attachments submitted via Bitey/Support are processed and retained.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Purpose of Support Attachments",
        "paragraphs": [
          "The Rider may choose to attach a photograph, screenshot or document to a chatbot or support request to explain an issue such as an app error, delivery problem, missing order, damaged package, COD discrepancy or safety incident. Attachments should be relevant to the issue and should not include unrelated personal information."
        ]
      },
      {
        "heading": "2. Collection and Access",
        "paragraphs": [
          "Attachments sent through the chatbot may be viewed by authorised support personnel and processed by technology or service providers used to respond to the request, review the reported issue, and maintain the related support record. Access is limited to people who need the information to provide support."
        ]
      },
      {
        "heading": "3. Third-Party and AI Processing",
        "paragraphs": [
          "Messages and images or documents you submit through the chatbot are processed to respond to your support request. A third-party chatbot or support provider may process this content to provide the service. Do not upload passwords, payment credentials, unrelated identity documents, or another person’s information unless it is genuinely needed and you are authorised to share it."
        ]
      },
      {
        "heading": "4. Retention and Deletion",
        "paragraphs": [
          "Photographs, screenshots and documents submitted through support may be retained while necessary to respond to the relevant ticket or to handle a safety incident, suspected fraud, complaint or dispute. Once an attachment is no longer required for those purposes, it will be deleted or anonymised as appropriate. Deletion of the Rider profile also triggers a review of associated support attachments. An attachment will be retained only where a continuing support, safety, security, recordkeeping or dispute-resolution purpose remains."
        ]
      },
      {
        "heading": "5. User Responsibilities",
        "paragraphs": [
          "Do not upload passwords, payment credentials, unrelated identity documents, or another person’s personal information unless it is genuinely needed and you are authorised to share it. Attachments must relate to your support request and must not contain abusive, fraudulent, or infringing material."
        ]
      },
      {
        "heading": "6. Questions and Requests",
        "paragraphs": [
          "For questions about support attachments, privacy or deletion, contact hello@neocloudbites.com or use the Support Agent ticket system."
        ]
      }
    ]
  },
  {
    "slug": "contact-grievance",
    "aliases": [
      "contact",
      "grievance"
    ],
    "title": "Contact, Grievance & Legal Entity Details - Rider",
    "shortTitle": "Contact & Grievance",
    "description": "Rider support escalation, privacy requests, and NeoCloudBites Private Limited contact details.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "1. Support",
        "paragraphs": [
          "Riders may raise technical, account, delivery-status, COD, safety, complaint, privacy or deletion concerns through the Support Agent ticket system or hello@neocloudbites.com. Include the Rider ID or relevant order reference where available."
        ]
      },
      {
        "heading": "2. Review",
        "paragraphs": [
          "We may review relevant platform records and coordinate with the associated Seller when a complaint concerns a seller-arranged delivery. We share only the information needed to address the issue and will communicate the outcome or next steps through the available support channel."
        ]
      },
      {
        "heading": "3. Privacy Requests",
        "paragraphs": [
          "You may contact NeoCloudBites directly about privacy or account deletion even while the Seller is reviewing operational closure. The Seller’s review does not decide your separate personal-data requests."
        ]
      },
      {
        "heading": "4. Company Details",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "Website: https://neocloudbites.com/",
          "Email: hello@neocloudbites.com",
          "Address: Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      },
      {
        "heading": "5. Governing Terms",
        "paragraphs": [
          "The Rider must follow the traffic, vehicle, and safety requirements for the delivery arrangement. NeoCloudBites and the Seller are each responsible for their own operations and handling of information."
        ]
      }
    ]
  },
  {
    "slug": "about",
    "aliases": [
      "about-us"
    ],
    "title": "About NeoCloudBites - Rider App",
    "shortTitle": "About Rider App",
    "description": "Role of NeoCloudBites technology in seller-arranged delivery workflows and corporate entity details.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "rider",
    "sections": [
      {
        "heading": "Platform Role",
        "paragraphs": [
          "NeoCloudBites provides technology for seller-arranged delivery workflows, including rider accounts, order assignments or references, order-status updates and support channels where enabled. Participating sellers appoint and manage their own riders except where another written arrangement applies. The platform currently does not provide live GPS-based rider tracking."
        ]
      },
      {
        "heading": "Company Details",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  }
];

export const SELLER_LEGAL_POLICIES: LegalPolicyDoc[] = [
  {
    "slug": "termsandcondition",
    "aliases": [
      "terms",
      "tc",
      "seller-agreement",
      "terms-and-conditions"
    ],
    "title": "Seller Agreement",
    "shortTitle": "Seller Agreement (T&C)",
    "description": "Agreement between NeoCloudBites Private Limited and participating sellers for kitchen operations and listings.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Parties and Purpose",
        "paragraphs": [
          "This Seller Agreement is between NeoCloudBites Private Limited (\"Platform\") and the individual or business registering to sell through the NeoCloudBites Seller App (\"Seller\"). By creating or using a seller account, submitting verification information, accepting an order, or using seller functionality, the Seller agrees to this Agreement and applicable platform policies."
        ]
      },
      {
        "heading": "2. Platform Role and Seller Independence",
        "paragraphs": [
          "The Platform provides technology for seller registration, verification workflow, subscription management, food listings, inventory, store availability, order management, delivery-area and status functionality, and support. Unless expressly agreed otherwise, the Seller operates an independent food business and is responsible for its products, premises, staff, operations, fulfilment and legal compliance. Platform access does not itself make the Seller an employee, agent or partner of NeoCloudBites."
        ]
      },
      {
        "heading": "3. Registration, Documents and Verification",
        "paragraphs": [
          "The Seller must provide accurate identity, contact, business, settlement and applicable food-business licence information. The Seller may be asked to upload licences, certificates, business proof, photographs or other verification materials. The Seller must ensure documents are genuine, current, readable and related to the actual business; must not upload another person’s information without authority; and must promptly update expired, suspended or changed details.",
          "The Platform may review submitted information, request clarification or additional evidence, reject incomplete or inconsistent applications, and limit account capabilities while verification remains incomplete. Verification is an administrative review based on information available to the Platform and should not be represented as a guarantee of every aspect of the Seller’s business or food products."
        ]
      },
      {
        "heading": "4. Food Business and Product Compliance",
        "paragraphs": [
          "The Seller is responsible for sourcing, ingredients, preparation, cooking, storage, hygiene, packaging, quality, quantity, portion information, allergens, pricing, product descriptions, and the licences or registrations applicable to the Seller’s activities. The Seller must comply with applicable FSSAI and other food-safety, consumer-protection, labelling, tax and business laws.",
          "The Seller must keep its food-business licence details current and provide information needed for seller verification and customer-facing disclosures. The Seller must not offer prohibited, unsafe, or misleading products, make unsupported health or allergen claims, or use photographs that misrepresent the food offered."
        ]
      },
      {
        "heading": "5. Listings, Images and Inventory",
        "paragraphs": [
          "All food names, descriptions, photographs, ingredients, portion sizes, prices, dietary statements, allergen disclosures and stock quantities must be accurate and current. The Seller must have rights or permission to upload photographs, logos, menus and other content. Images must not materially misrepresent the item sold.",
          "The Seller must update sold-out items, temporary unavailability, changed prices, discontinued products and operating hours promptly. Switching a store offline does not automatically cancel orders already accepted; the Seller remains responsible for managing accepted orders and communicating any inability to fulfil them."
        ]
      },
      {
        "heading": "6. Order Acceptance and Fulfilment",
        "paragraphs": [
          "The Seller must monitor incoming orders and confirm each order within five minutes of the recorded order-placement time. If confirmation is not recorded within that period, the Platform will automatically cancel the order. The Seller must not prepare or dispatch an automatically cancelled order unless a new valid order exists.",
          "The Seller must fulfil accepted orders accurately and safely, keep order statuses updated, and report stock, preparation, packaging, or delivery problems promptly. Repeated failure to confirm or fulfil orders may result in warnings, restrictions on order acceptance, or account suspension."
        ]
      },
      {
        "heading": "7. Delivery and Rider Management",
        "paragraphs": [
          "The Seller arranges delivery directly or through Riders it appoints. The Seller is responsible for selecting suitable Riders, checking their identity and required documents, defining delivery procedures, sharing only the customer information needed for fulfilment, and removing access when a Rider is no longer authorised.",
          "The Platform does not currently provide live GPS-based rider tracking. The Seller should not promise a tracking capability that is not available. The Seller remains responsible for appropriate food handling, delivery instructions and handling rider-related operational issues."
        ]
      },
      {
        "heading": "8. COD and Financial Reconciliation",
        "paragraphs": [
          "The Seller decides whether to authorise a rider to collect COD and must ensure only authorised riders receive that authority. The Seller must define in writing settlement frequency, deadlines, amount reconciliation, handover method, proof of handover, discrepancy handling and escalation. The Platform may record order amounts and statuses but does not guarantee recovery of cash not remitted by a rider or settlement between Seller and rider."
        ]
      },
      {
        "heading": "9. Subscriptions, Fees and Taxes",
        "paragraphs": [
          "Seller subscription charges, duration, included features, renewal terms and applicable taxes must be disclosed before payment. The Seller must pay amounts validly due under the selected plan and applicable terms. Subscription payment does not guarantee order volume, sales, revenue or business performance. Additional commissions or fees must be appropriately disclosed before they apply and handled lawfully.",
          "Each party is responsible for its own tax and business compliance obligations. The Seller must maintain accurate records and provide information reasonably necessary for invoices, refunds, financial reconciliation and legal compliance."
        ]
      },
      {
        "heading": "10. Complaints and Corrective Action",
        "paragraphs": [
          "The Seller must respond promptly to complaints about food quality, ingredients, allergens, listing accuracy, quantity, packaging, order fulfilment, cancellation, or delivery. The Seller must provide accurate information, preserve relevant records, and complete agreed corrective action or remedies.",
          "The Platform may review order and listing records, request corrections or supporting documents, restrict listings, pause order acceptance, or limit account access when there are safety concerns, fraud, repeated failures, or material policy breaches. The Seller may contact support to ask for a decision to be reviewed."
        ]
      },
      {
        "heading": "11. Customer Data and Confidentiality",
        "paragraphs": [
          "The Seller may use customer contact and delivery information only to receive, prepare, fulfil, and support the relevant order. The Seller must protect the information, limit staff access, and must not sell it or use it for unrelated marketing.",
          "The Seller must promptly notify the Platform where it becomes aware of an unauthorised disclosure, loss or misuse of customer data received through the Platform and cooperate with reasonable steps to contain and review the report."
        ]
      },
      {
        "heading": "12. Intellectual Property and Licence",
        "paragraphs": [
          "The Seller retains ownership of content it owns or is authorised to use. The Seller grants the Platform a non-exclusive, royalty-free licence to host, reproduce, display, format and use that content as reasonably necessary to operate, maintain and promote the Seller’s listings and the Platform. This does not transfer ownership to the Platform.",
          "The Seller warrants that its submissions do not knowingly infringe third-party rights, violate law or mislead customers. The Seller must notify the Platform if it loses the right to use submitted material."
        ]
      },
      {
        "heading": "13. Suspension, Termination and Disputes",
        "paragraphs": [
          "The Seller may request account deletion directly through Seller App Settings. Another seller or platform administrator does not need to approve the request. Deletion does not automatically cancel accepted orders, settle unpaid amounts, refund subscriptions, or remove transaction and compliance records that still need to be kept. The Platform may suspend or terminate access for fraud, repeated order failures, unlawful listings, food-safety concerns, invalid verification materials, or non-payment.",
          "The parties should first use the available support channel to try to resolve platform-related disputes. This Agreement is governed by the laws of India."
        ]
      },
      {
        "heading": "14. Contact",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  },
  {
    "slug": "privacypolicy",
    "aliases": [
      "privacy",
      "privacy-policy"
    ],
    "title": "Privacy Policy - Seller App",
    "shortTitle": "Seller Privacy Policy",
    "description": "Processing of seller account, KYC/verification documents, operational, and financial information.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Purpose and Scope",
        "paragraphs": [
          "This Policy explains the processing of personal and business-related information when an individual or business applies for, operates, or closes a seller account through the NeoCloudBites Seller App. It applies to seller account information, verification submissions, listings, transactions and communications handled by NeoCloudBites. This Policy complements the Seller Agreement and Account Deletion & Data Rights Policy."
        ]
      },
      {
        "heading": "2. Categories of Information",
        "paragraphs": [
          "Account information may include the seller representative’s name, mobile number, email address, authentication data, account identifiers, and authorised user or staff information where relevant.",
          "Business and verification information may include business name and address, food-business registration or licence details, documents submitted for verification, settlement or bank-related details necessary for permitted payments, menu information, product photographs, pricing, inventory, operating status, and customer-facing listing content.",
          "Operational and financial information may include order records, order status, cancellation history, subscription and billing records, invoices, payment and refund status, COD-related records available to the platform, complaints, support tickets, and communications.",
          "Technical and security information may include app version, device and operating-system details, access logs, crash information, IP-related data, and diagnostics collected by the app, its hosting environment, or integrated SDKs where implemented."
        ]
      },
      {
        "heading": "3. Why We Process Information",
        "paragraphs": [
          "We use seller information to create and secure accounts; verify the seller and business; display seller details and listings; manage subscriptions, billing, orders, inventory and delivery workflows; respond to customer complaints; address fraud or security reports; improve service reliability; and maintain necessary business and transaction records.",
          "We use verification documents to review the seller application and maintain relevant business records. Seller content such as food photographs and menu descriptions may be displayed to customers as part of a listing."
        ]
      },
      {
        "heading": "4. Verification Documents and Images",
        "paragraphs": [
          "Documents and images submitted for verification may contain personal information about owners, authorised representatives, business premises or other individuals. The Seller must ensure that it is authorised to provide each item and should avoid uploading information that is not requested or necessary.",
          "Access to raw verification documents should be restricted to personnel or providers who need them for verification, support, fraud prevention, compliance or legal purposes. A document being reviewed does not mean all information in it should be copied into general account fields or exposed to customers."
        ]
      },
      {
        "heading": "5. Sharing and Processors",
        "paragraphs": [
          "We may share information with hosting and database providers, support systems, verification services, communication providers, payment services, professional advisers, and authorities when needed for platform operations or in response to a valid legal request. Seller and listing information is shown to customers as needed to display the seller and fulfil orders. Rider details may be processed for delivery operations.",
          "The Company does not sell seller personal data. We may share information with service providers that host, operate, secure, or support the platform. Those providers receive the information needed to perform their services."
        ]
      },
      {
        "heading": "6. Data Security and Incident Handling",
        "paragraphs": [
          "We use security measures designed to protect seller information, including access controls and safeguards for systems that store or transmit records. Sellers must protect account credentials and ensure that only authorised staff use their accounts.",
          "If verification documents, settlement information, customer data, or account credentials appear to have been exposed or misused, contact support promptly and provide the relevant details. We will review the report and take steps to protect affected accounts or systems."
        ]
      },
      {
        "heading": "7. Retention",
        "paragraphs": [
          "We keep seller information for as long as needed to operate and verify the account, manage subscriptions and payments, reconcile orders and settlements, respond to complaints, maintain security, and keep required records. Different records, such as food photographs, licences, invoices, and support attachments, may have different retention periods.",
          "After account deletion, we delete or anonymise eligible personal information and documents. We may retain invoices, transaction records, compliance records, complaint records, or security information for as long as they are needed for accounting, safety, fraud prevention, or dispute resolution. Access to retained records is limited to those purposes."
        ]
      },
      {
        "heading": "8. Rights and Account Deletion",
        "paragraphs": [
          "Sellers may request correction, access, deletion where permitted, withdrawal of consent where applicable, or assistance with a privacy complaint through support or hello@neocloudbites.com. Seller account deletion is direct and does not require another seller’s approval. Outstanding operational issues may be handled separately but must not create an indefinite approval barrier to processing a valid deletion request.",
          "You can request deletion in Seller App Settings. If you cannot sign in or the in-app option is unavailable, contact hello@neocloudbites.com or use the account-deletion webpage published by NeoCloudBites. We delete or anonymise eligible account data after the deletion process, while keeping records that are still needed for transactions, security, or recordkeeping."
        ]
      },
      {
        "heading": "9. Chatbot and Support Attachments",
        "paragraphs": [
          "If you upload a document, image, or screenshot through the support chatbot, it may be processed by support systems and service providers to respond to your request and maintain the related support record. Share only information relevant to the issue. We may keep an attachment while a complaint or dispute remains open; otherwise, eligible attachments are deleted or anonymised under the applicable retention period.",
          "Attachments connected to an open complaint, security issue, or dispute may be kept until the matter is resolved. Other eligible attachments are deleted or anonymised when they are no longer needed."
        ]
      },
      {
        "heading": "10. Business and Compliance Information",
        "paragraphs": [
          "We use business and compliance information to verify sellers, manage food listings and orders, process subscriptions and payments, respond to complaints, and maintain the records needed for platform operations. Sellers must keep their business and food-safety information accurate and up to date."
        ]
      },
      {
        "heading": "11. Contact",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  },
  {
    "slug": "subscription-billing-policy",
    "aliases": [
      "subscription-policy",
      "billing-policy"
    ],
    "title": "Seller Subscription & Billing Policy",
    "shortTitle": "Subscription & Billing",
    "description": "Subscription plan disclosure, activation, renewal, cancellation, refunds, invoices, and taxes.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Plan Information Before Purchase",
        "paragraphs": [
          "The Platform may make seller subscription plans available through the Seller App or another authorised channel. The applicable fee, duration, included features, billing cycle, taxes, renewal method and any limitations should be displayed before the Seller commits to payment. The Seller is responsible for reviewing the selected plan and keeping billing contact details current."
        ]
      },
      {
        "heading": "2. Activation and Verification",
        "paragraphs": [
          "Subscription benefits become available after successful payment and completion of required seller verification. If payment or verification is incomplete, activation may be delayed or some features may remain unavailable. We will notify the Seller of the outstanding step through the available channel."
        ]
      },
      {
        "heading": "3. Renewal, Expiry and Plan Changes",
        "paragraphs": [
          "Renewal terms and expiry dates will be shown to the Seller. Automatic renewal applies only when the Seller has been informed of the terms and authorised it. We will notify Sellers of material changes to fees, plan features, or renewal terms through the registered contact channel."
        ]
      },
      {
        "heading": "4. Cancellation of Subscription",
        "paragraphs": [
          "The Seller may request subscription cancellation through available account controls or support. Unless the applicable plan terms or law provide otherwise, cancellation may stop future renewal but does not by itself guarantee a refund for a completed billing period. The effect of cancellation on listings, order access, promotional features or other plan benefits should be explained in the plan terms."
        ]
      },
      {
        "heading": "5. Refund Requests",
        "paragraphs": [
          "Refund requests are reviewed using the plan terms shown at purchase, the timing and reason for the request, whether the subscription has been activated or used, and the payment status. Approved refunds are initiated through the relevant payment process; the time taken to receive the money may depend on the payment provider or bank."
        ]
      },
      {
        "heading": "6. Fees, Invoices and Taxes",
        "paragraphs": [
          "Any commission, transaction fee, promotional fee or other additional charge must be properly disclosed before it applies. Invoices and payment receipts will be made available through the platform or the applicable billing process. Each party remains responsible for its own tax obligations. The Seller must provide accurate business and billing details where necessary for invoicing."
        ]
      },
      {
        "heading": "7. Meal or Seller-Provided Subscriptions",
        "paragraphs": [
          "Where the Seller offers meal plans or recurring food subscriptions to customers, the Seller remains responsible for accurate descriptions, available options, pricing, delivery terms and lawful changes. Seller changes must not mislead customers or bypass order confirmation and refund obligations."
        ]
      },
      {
        "heading": "8. Records and Disputes",
        "paragraphs": [
          "The Seller should retain relevant invoices, payment references and plan communications. Billing disputes may be submitted through support with the Seller ID, invoice or payment reference, description of the issue, and any relevant evidence. The Company may review the available transaction records and communicate next steps."
        ]
      },
      {
        "heading": "8. Contact",
        "paragraphs": [
          "Billing support: hello@neocloudbites.com",
          "Support: Support Agent ticket system"
        ]
      }
    ]
  },
  {
    "slug": "food-listing-policy",
    "aliases": [
      "inventory-policy",
      "listing-policy"
    ],
    "title": "Food Listing & Inventory Policy",
    "shortTitle": "Food Listing & Inventory",
    "description": "Listing accuracy, FSSAI licences, allergen declarations, stock management, and 5-minute confirmation rules.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Listing Accuracy",
        "paragraphs": [
          "The Seller must ensure that food names, descriptions, photographs, ingredients, portion sizes, prices, dietary classifications, allergen declarations, availability and other product information are accurate, complete where required, current and not misleading. Claims should reflect the actual product and preparation process."
        ]
      },
      {
        "heading": "2. Photographs and Intellectual Property",
        "paragraphs": [
          "The Seller may upload only photographs, logos, menus and other materials that it owns or is authorised to use. Images must not materially misrepresent the product, portion or packaging. The Seller remains responsible for rights and permissions for its content and for responding to substantiated rights complaints."
        ]
      },
      {
        "heading": "3. Food Safety and Licences",
        "paragraphs": [
          "The Seller must comply with applicable food-safety laws and maintain all registrations or licences required for its business. It must provide accurate licence information and promptly update the Platform if a licence expires, is suspended, withdrawn or changes. The Platform may restrict listings or seller access where necessary for compliance or safety."
        ]
      },
      {
        "heading": "4. Ingredients and Allergens",
        "paragraphs": [
          "Ingredient and allergen declarations must be accurate and comply with applicable requirements. Sellers must not make unsupported allergen-free, health, nutrition or dietary claims and should disclose relevant information reasonably needed by customers to make informed decisions."
        ]
      },
      {
        "heading": "5. Inventory and Availability",
        "paragraphs": [
          "Stock quantities and availability must be updated promptly when an item is sold out, temporarily unavailable or discontinued. The Seller must monitor its store status and should mark the store offline when it cannot accept new orders. Switching offline does not automatically cancel already accepted orders."
        ]
      },
      {
        "heading": "6. Pricing and Charges",
        "paragraphs": [
          "The Seller sets the prices for its food items and must keep them accurate in the listing. The Seller must not add unauthorised charges after an order is placed or use misleading prices, discounts, or promotional claims. Price changes apply to future orders."
        ]
      },
      {
        "heading": "7. Order Confirmation",
        "paragraphs": [
          "The Seller must confirm orders within five minutes of placement. If confirmation is not recorded within that window, the system will automatically cancel the order. An automatically cancelled order must not be fulfilled under the normal workflow unless a new valid order is placed."
        ]
      },
      {
        "heading": "8. Prohibited and Restricted Listings",
        "paragraphs": [
          "The Platform may reject, hide, remove or restrict products that are unlawful, unsafe, materially misleading, prohibited by applicable policy, or inconsistent with verification requirements. The Seller must promptly respond to requests for clarification or corrective information."
        ]
      },
      {
        "heading": "9. Complaints and Corrective Action",
        "paragraphs": [
          "The Seller must promptly address substantiated complaints concerning quality, allergens, description accuracy, quantity, packaging or fulfilment. The Platform may request corrective action or evidence, restrict a listing, or suspend access when justified by safety, compliance or repeated accuracy concerns."
        ]
      },
      {
        "heading": "10. Records and Cooperation",
        "paragraphs": [
          "The Seller must maintain the business and transaction records needed to operate its service and provide relevant information when required to review a complaint, support a refund decision, verify seller information, or respond to an official request."
        ]
      }
    ]
  },
  {
    "slug": "delivery-rider-agreement",
    "aliases": [
      "rider-agreement",
      "delivery-agreement"
    ],
    "title": "Seller Delivery & Rider Agreement",
    "shortTitle": "Delivery & Rider Agreement",
    "description": "Seller appointment and verification of riders, delivery estimates, customer confidentiality, and COD handover.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Appointment and Relationship",
        "paragraphs": [
          "The Seller appoints the Rider to deliver the Seller’s orders. A Rider App account does not by itself make the Rider an employee of NeoCloudBites. The Seller and Rider should separately agree on payment, schedules, cash handling, vehicle use, and other working arrangements."
        ]
      },
      {
        "heading": "2. Rider Verification",
        "paragraphs": [
          "The Seller is responsible for checking the Rider’s identity, contact details, suitability, and any documents needed for the delivery arrangement. Keep verification records secure, limit access to people who need them, and remove delivery access when the Rider is no longer authorised. Do not collect or retain verification documents without a clear purpose."
        ]
      },
      {
        "heading": "3. Assignment and Delivery Duties",
        "paragraphs": [
          "The Seller should provide correct order information and lawful delivery instructions. The Rider must collect the correct order, handle food appropriately, accurately update delivery statuses and use customer details only for the assigned delivery. The Seller must promptly inform the Rider of changes, cancellations or special handling requirements."
        ]
      },
      {
        "heading": "4. Delivery Estimates and Tracking",
        "paragraphs": [
          "The platform provides order-status functionality but currently does not provide live GPS-based rider tracking. A status or estimate must not be represented as continuous location tracking. Where the app provides a delay adjustment feature, the Rider may use the available five- or ten-minute delay option when appropriate; this is an estimate update, not a guarantee."
        ]
      },
      {
        "heading": "5. Customer Information",
        "paragraphs": [
          "The Seller may share only customer information needed for assigned deliveries. The Rider must not copy, sell, disclose, retain or use the information for unrelated purposes. Both parties should take reasonable steps to protect order information and report suspected loss or misuse."
        ]
      },
      {
        "heading": "6. COD Collection and Handover",
        "paragraphs": [
          "A Rider may collect COD only where authorised by the Seller. The Rider must collect the correct amount, record payment status accurately, secure collected funds and remit them under the agreed arrangement. The Seller and Rider should agree in writing on settlement times, handover proof, discrepancies and escalation."
        ]
      },
      {
        "heading": "7. Safety and Legal Compliance",
        "paragraphs": [
          "The Rider must follow applicable traffic, road safety, vehicle, licensing, insurance and other legal requirements. Unsafe driving or performing deliveries while impaired is prohibited. The Seller must not require the Rider to perform unlawful or unsafe conduct."
        ]
      },
      {
        "heading": "8. Incidents and Complaints",
        "paragraphs": [
          "The Rider must promptly report accidents, missing orders, cash differences, suspected fraud, failed deliveries and customer complaints. The Seller must cooperate in reviewing the incident and any mandatory reporting obligations. Both parties should preserve relevant records without unnecessarily retaining customer personal data."
        ]
      },
      {
        "heading": "9. End of Appointment",
        "paragraphs": [
          "When the seller-rider arrangement ends, the parties should reconcile active deliveries, COD, records, and property; remove access for a rider who is no longer authorised; and securely handle or delete customer information that is no longer needed."
        ]
      },
      {
        "heading": "10. Contact and Disputes",
        "paragraphs": [
          "Platform-related assistance is available through support or hello@neocloudbites.com. Seller-rider commercial disputes should be handled under their agreement. Platform records may assist with a dispute but do not necessarily prove physical cash handover."
        ]
      }
    ]
  },
  {
    "slug": "cod-policy",
    "aliases": [
      "cod-settlement",
      "cod"
    ],
    "title": "COD Collection & Settlement Policy - Seller",
    "shortTitle": "COD Settlement Policy",
    "description": "Authorising riders for COD, written settlement terms, reconciliation responsibility, and cancelled order rules.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Purpose and Scope",
        "paragraphs": [
          "This Policy defines the operational roles of NeoCloudBites, sellers and seller-appointed riders in cash-on-delivery transactions. It complements the Seller Agreement and Seller Delivery & Rider Agreement."
        ]
      },
      {
        "heading": "2. Authorisation",
        "paragraphs": [
          "The Seller is responsible for determining which Riders may collect COD and must not grant collection access to a person who has not been appropriately verified for the arrangement. The Seller should promptly revoke COD authority when it is no longer required."
        ]
      },
      {
        "heading": "3. Amount and Collection Record",
        "paragraphs": [
          "The Rider must collect only the amount shown for the order or another amount expressly authorised by the Seller through the ordering process. The Rider must record collection status accurately and provide any agreed confirmation or receipt. Customers must not be asked to pay unauthorised charges."
        ]
      },
      {
        "heading": "4. Written Settlement Arrangement",
        "paragraphs": [
          "The Seller and Rider should document settlement frequency and deadlines; cash handover or lawful electronic transfer method; order-level reconciliation; proof of transfer or receipt; treatment of shortages, discrepancies, disputes and missing funds; and an escalation process. The arrangement should be clear enough to identify which order and amount each settlement relates to."
        ]
      },
      {
        "heading": "5. Seller Responsibility",
        "paragraphs": [
          "The Seller is responsible for reconciling rider collections and managing any outstanding balance with the Rider. The platform does not guarantee recovery of cash that a Rider fails to remit, nor does a recorded payment status necessarily prove that physical cash has been handed over."
        ]
      },
      {
        "heading": "6. Platform Records",
        "paragraphs": [
          "The platform may provide order references, recorded payment status, and relevant technical records to help resolve a dispute or complaint. These records show the information recorded in the app; they do not prove physical cash handover unless that handover was recorded in the platform."
        ]
      },
      {
        "heading": "7. Cancelled Orders",
        "paragraphs": [
          "COD must not be collected for an order automatically cancelled because the Seller did not confirm within five minutes. If cash was collected in error, the Seller and Rider must correct the payment status and return any amount collected in error."
        ]
      },
      {
        "heading": "8. Disputes and Support",
        "paragraphs": [
          "Document discrepancies promptly and use the Support Agent system or hello@neocloudbites.com where platform records or technical assistance are needed. Include relevant order references and avoid sending unrelated personal information."
        ]
      }
    ]
  },
  {
    "slug": "account-deletion",
    "aliases": [
      "data-rights",
      "delete-account"
    ],
    "title": "Account Deletion & Data Rights - Seller",
    "shortTitle": "Account Deletion & Rights",
    "description": "Direct deletion without admin/other-seller approval, 30-day soft deletion, and document/record retention.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Direct Deletion Request",
        "paragraphs": [
          "You can request account deletion directly in Seller App Settings. Another seller or platform administrator does not need to approve the request. If you cannot access the app or the in-app option is unavailable, use the account-deletion page on the NeoCloudBites website or email hello@neocloudbites.com. You do not need to reinstall the app to submit a request."
        ]
      },
      {
        "heading": "2. Effect on Operations",
        "paragraphs": [
          "A deletion request does not automatically cancel accepted customer orders, settle invoices, refund subscriptions, or end separate agreements. We may ask the Seller to complete or transfer accepted orders and identify outstanding financial matters. These matters are handled separately and do not require approval from another seller or platform administrator to submit the deletion request."
        ]
      },
      {
        "heading": "3. Verification and Timeline",
        "paragraphs": [
          "We may verify the account before processing the request and will communicate its status. After verification, the account enters a 30-day soft-deletion period. During that period, the account may be recoverable. If the Seller logs in, the request is cancelled automatically and a new request is required if deletion is still desired."
        ]
      },
      {
        "heading": "4. Data and Documents in Scope",
        "paragraphs": [
          "The request covers eligible account and contact information, verification documents, business representative details, listings, food photographs, support attachments, and other personal data associated with the Seller account. We remove active listings and delete or anonymise eligible information. Historical order and transaction records may remain where needed for accounting, complaints, or recordkeeping."
        ]
      },
      {
        "heading": "5. Records We May Keep",
        "paragraphs": [
          "We may keep invoices, tax records, subscription and payment details, order records, compliance information, complaints, security logs, or dispute evidence when needed for accounting, compliance, safety, or dispute resolution. We restrict access to those records and delete them when they are no longer needed."
        ]
      },
      {
        "heading": "6. Images and Verification Documents",
        "paragraphs": [
          "After deletion, verification documents and business images are removed from active seller-facing and review systems when they are no longer needed. We may retain a specific document if it is needed for an open complaint, security issue, dispute, or recordkeeping purpose. Retained material is limited to that purpose and removed when it is no longer needed."
        ]
      },
      {
        "heading": "7. Other Data Rights",
        "paragraphs": [
          "Sellers may separately request access, correction, deletion where permitted or other applicable personal-data rights through support or hello@neocloudbites.com. Operational matters do not remove those rights."
        ]
      },
      {
        "heading": "8. Contact",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "hello@neocloudbites.com",
          "https://neocloudbites.com/"
        ]
      }
    ]
  },
  {
    "slug": "intellectual-property",
    "aliases": [
      "ip-policy",
      "seller-content-policy"
    ],
    "title": "Intellectual Property & Seller Content Policy",
    "shortTitle": "Intellectual Property",
    "description": "Platform IP, seller ownership and non-exclusive licence for menus/photos, warranties, and takedown reports.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Platform IP",
        "paragraphs": [
          "The NeoCloudBites name, logo, software, interface and original platform materials are owned by or licensed to the Company. The Seller may not reproduce, modify, distribute or commercially exploit protected materials without authorisation, except where permitted by law."
        ]
      },
      {
        "heading": "2. Seller Ownership and Licence",
        "paragraphs": [
          "The Seller retains ownership of its photographs, menus, descriptions, logos and other content that it owns or is authorised to use. The Seller grants the Platform a non-exclusive, royalty-free licence to host, reproduce, display, format and use the content as reasonably needed to operate, maintain and promote listings and the Platform. Ownership does not transfer to the Platform."
        ]
      },
      {
        "heading": "3. Seller Warranties",
        "paragraphs": [
          "The Seller is responsible for ensuring submitted content is accurate, lawful, not misleading and does not infringe third-party rights. The Seller must maintain permission to use photos, logos, descriptions and other material and must promptly correct material that is inaccurate or no longer authorised."
        ]
      },
      {
        "heading": "4. Prohibited Content",
        "paragraphs": [
          "The Platform may reject or remove content that is unlawful, unsafe, fraudulent, materially misleading, infringing or inconsistent with platform rules. This may include false licence claims, copied photographs, misleading discounts or product images that materially misrepresent the offered food."
        ]
      },
      {
        "heading": "5. Rights Complaints",
        "paragraphs": [
          "A rights holder may report content through support or hello@neocloudbites.com. Reports should identify the content, rights claimed, relevant URLs or listing identifiers, supporting evidence and contact details. The Platform may request clarification and take proportionate action where justified."
        ]
      },
      {
        "heading": "6. Contact",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "hello@neocloudbites.com"
        ]
      }
    ]
  },
  {
    "slug": "contact-grievance",
    "aliases": [
      "contact",
      "grievance"
    ],
    "title": "Contact, Grievance & Legal Entity Details - Seller",
    "shortTitle": "Contact & Grievance",
    "description": "Seller support channels, complaint scope, review workflow, and NeoCloudBites Private Limited details.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "1. Support Channels",
        "paragraphs": [
          "Sellers may contact support through the Support Agent system or hello@neocloudbites.com. Include the Seller ID, relevant order or subscription reference and a clear description of the issue."
        ]
      },
      {
        "heading": "2. Scope of Complaints",
        "paragraphs": [
          "Support can help with account registration and verification, listings, order acceptance, food complaints, subscription billing, payment status, COD disputes, delivery coordination, privacy, security, and account deletion. We will refer issues to the relevant seller or team where action is needed and communicate next steps."
        ]
      },
      {
        "heading": "3. Review and Outcomes",
        "paragraphs": [
          "We review complaints, may request supporting information or refer the issue to the relevant team or service provider, and communicate the outcome or next steps through the available support channel."
        ]
      },
      {
        "heading": "4. Legal Entity",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "Website: https://neocloudbites.com/",
          "Email: hello@neocloudbites.com",
          "Address: Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      },
      {
        "heading": "5. Applicable Law",
        "paragraphs": [
          "The Seller is responsible for maintaining the business registrations, food-safety licences, tax records, and other business information needed for its operations. This Agreement is governed by the laws of India."
        ]
      }
    ]
  },
  {
    "slug": "about",
    "aliases": [
      "about-us"
    ],
    "title": "About NeoCloudBites - Seller App",
    "shortTitle": "About Seller App",
    "description": "Role of the NeoCloudBites Seller platform and official legal entity information.",
    "effectiveDate": "24 October 2026",
    "lastUpdated": "27 October 2026",
    "role": "seller",
    "sections": [
      {
        "heading": "Our Role",
        "paragraphs": [
          "NeoCloudBites provides a technology platform through which participating sellers can manage seller profiles, verification, subscriptions, food listings, inventory, orders, store availability, delivery areas and order statuses. Sellers remain responsible for their food operations, products, fulfilment and applicable business compliance."
        ]
      },
      {
        "heading": "Company Details",
        "paragraphs": [
          "NeoCloudBites Private Limited",
          "https://neocloudbites.com/",
          "hello@neocloudbites.com",
          "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India"
        ]
      }
    ]
  }
];

export function getPoliciesForRole(role: LegalRole): LegalPolicyDoc[] {
  switch (role) {
    case "rider":
      return RIDER_LEGAL_POLICIES;
    case "seller":
      return SELLER_LEGAL_POLICIES;
    case "customer":
    default:
      return CUSTOMER_LEGAL_POLICIES;
  }
}

export function findPolicyBySlug(role: LegalRole, slugOrAlias: string): LegalPolicyDoc | undefined {
  const clean = (slugOrAlias || "").toLowerCase().trim().replace(/^\/+|\/+$/g, "");
  const list = getPoliciesForRole(role);
  return list.find(
    (p) => p.slug.toLowerCase() === clean || p.aliases.some((a) => a.toLowerCase() === clean)
  );
}
