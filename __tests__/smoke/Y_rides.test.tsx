/**
 * Section Y: places, the map and offering rides (integration Phase 6; UC-12, UC-13, UC-22, UC-24, FR14, FR18, FR24).
 * The server is the mock route table (addresses, routes and the driver's rides); the map and the phone's location are the
 * fakes of __tests__/mockDevice.tsx. The clock is 12 Dec 2026, 10:00 in Jordan.
 *
 * Y1  Driver home lists the upcoming rides and opens one
 * Y2  the place search: 3 characters, debounce, the language, choosing a place
 * Y3  "Use my location": permission, the address, the refusals
 * Y4  the route preview: distance, time, estimated fare, the map draws the markers, the line and the OSM tiles
 * Y5  stops: add up to 5, remove
 * Y6  the form's validation, in order, and nothing is sent
 * Y7  publishing: the request, the new ride in the list, the draft cleared
 * Y8  the server's refusals, in words
 * Y9  publishing is blocked by a low balance or a waiting vehicle change
 * Y10 My ride: the details, edit before and after an acceptance
 * Y11 cancel: the cost first, then a reason
 * Y12 `ride:updated` reloads the ride; the driver Map tab shows the next ride
 */
import { describe, expect } from "@jest/globals";
import { apiError, driverProfile, driverRide, place, wallet } from "../apiFixtures";
import {
  arrowBack,
  choosePlace,
  forLangs,
  hasText,
  isAt,
  login,
  mockApi,
  mockDatePicker,
  mockLocation,
  mockMaps,
  openTab,
  press,
  pressLabel,
  rows,
  serverEmit,
  startApp,
  tabs,
  typeInto,
  valueOfLabel,
  wait,
  type Lang,
  type Tr,
} from "../helpers";

const L = {
  start: (t: Tr) => t("Start location", "موقع الانطلاق"),
  end: (t: Tr) => t("Destination", "الوجهة"),
  stop: (t: Tr, n: number) => t(`Stop ${n}`, `المحطة ${n}`),
  departure: (t: Tr) => t("Departure", "المغادرة"),
  seats: (t: Tr) => t("Seats", "المقاعد"),
  addStop: (t: Tr) => t("Add a stop (optional)", "إضافة محطة (اختياري)"),
  publish: (t: Tr) => t("Publish ride", "نشر الرحلة"),
  useMyLocation: (t: Tr) => t("Use my location", "استخدم موقعي"),
};

const typed = { abdali: (t: Tr) => t("Abd", "العب"), shmeisani: (t: Tr) => t("Shm", "الشم"), university: (t: Tr) => t("Univ", "الجامع"), sweileh: (t: Tr) => t("Swe", "صوي") };
const DEPARTURE = new Date("2026-12-14T07:30:00Z");

async function atDriverHome(lang: Lang, t: Tr) {
  await startApp(lang);
  await login(t);
  await openTab(tabs.settings(t));
  await press(rows.switchRole(t));
}

async function atOfferRide(lang: Lang, t: Tr) {
  await atDriverHome(lang, t);
  await press(t("Create new ride", "إنشاء رحلة جديدة"));
}

/** The two places and the departure, as a driver fills them. */
async function fillRide(lang: Lang, t: Tr, seats = "2") {
  await choosePlace(L.start(t), typed.abdali(t), place("Abdali", lang).address);
  await choosePlace(L.end(t), typed.university(t), place("University", lang).address);
  mockDatePicker.willPick(DEPARTURE);
  await pressLabel(L.departure(t));
  await typeInto(L.seats(t), seats);
}

const withRide = (ride = driverRide()) => {
  mockApi.on("GET /rides/mine", 200, { data: [{ id: ride.id, status: ride.status, startAddress: ride.start.address, endAddress: ride.end.address, stops: ride.stops, departureAt: ride.departureAt, estDurationMin: ride.estDurationMin, estArrivalAt: ride.estArrivalAt, ratePerKm: ride.ratePerKm, vehicleType: ride.vehicleType, seatsTotal: ride.seatsTotal, seatsAvailable: ride.seatsAvailable }], meta: { page: 1, pageSize: 20, hasMore: false } });
  mockApi.on("GET /rides/{id}", 200, { data: ride });
  // an edit changes the seats or the departure; a cancel makes the ride cancelled
  mockApi.on("PATCH /rides/{id}", (request) => {
    const body = request.body as { seats?: number; departureAt?: string };
    if (body.seats !== undefined) {
      ride.seatsAvailable += body.seats - ride.seatsTotal;
      ride.seatsTotal = body.seats;
    }
    if (body.departureAt) ride.departureAt = body.departureAt;
    return { status: 200, body: { data: ride } };
  });
  mockApi.on("POST /rides/{id}/cancel", () => ({ status: 200, body: { data: { ride: { ...ride, status: "cancelled" }, late: false, compensatedBookingIds: [], cancelledPendingIds: [] } } }));
  return ride;
};

describe("Y. Places, the map and offering rides", () => {
  forLangs("Y1", "Driver home lists the upcoming rides; Open shows My ride with the map", async ({ lang, t }) => {
    withRide();
    await atDriverHome(lang, t);
    expect(hasText(place("Abdali").address)).toBe(true);
    expect(hasText(t("3 of 3 seats free", "3 من 3 مقاعد شاغرة"))).toBe(true);
    expect(hasText(t("Available", "متاحة"))).toBe(true);
    await press(t("Open", "فتح"));
    expect(isAt.driverRide(t)).toBe(true);
    expect(mockApi.calls("GET /rides/7")).toHaveLength(1);
    // the map drew the start and the destination, the route line and the OpenStreetMap tiles
    const drawn = mockMaps.drawn();
    expect(drawn.markers.map((marker) => marker.title)).toEqual(expect.arrayContaining([t("Start", "الانطلاق"), t("Destination", "الوجهة")]));
    expect(drawn.lines).toContain(2);
    expect(drawn.tiles[0]).toBe("http://api.test/api/v1/geo/tiles/{z}/{x}/{y}.png");
    expect(hasText("© OpenStreetMap contributors")).toBe(true);
  });

  forLangs("Y2", "the place search waits for 3 characters and the pause, asks in the app's language and fills the field", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    await typeInto(L.start(t), t("Ab", "ال"));
    await wait(450);
    expect(mockApi.calls("GET /geo/search")).toHaveLength(0);
    // keys typed one after the other are one search
    await typeInto(L.start(t), t("Abd", "العب"));
    await typeInto(L.start(t), t("Abda", "العبد"));
    await wait(450);
    const calls = mockApi.calls("GET /geo/search");
    expect(calls).toHaveLength(1);
    expect(calls[0]?.query).toEqual({ q: t("Abda", "العبد"), lang });
    await press(place("Abdali", lang).address);
    expect(valueOfLabel(L.start(t))).toBe(place("Abdali", lang).address);
    // typing again clears the choice
    await typeInto(L.start(t), t("Abdal", "العبدل"));
    expect(valueOfLabel(L.start(t))).toBe(t("Abdal", "العبدل"));
  });

  forLangs("Y2b", "no match and a search that fails are explained", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    await typeInto(L.start(t), "zzzz");
    await wait(450);
    expect(hasText(t("No place found. Try another name.", "لم يتم العثور على مكان. جرّب اسماً آخر."))).toBe(true);
    mockApi.on("GET /geo/search", 503, apiError("GEOCODING_UNAVAILABLE"));
    await typeInto(L.start(t), "Abdali");
    await wait(450);
    expect(hasText(t("The address search is not available right now. Try again in a moment.", "خدمة البحث عن العناوين غير متاحة الآن. حاول بعد قليل."))).toBe(true);
  });

  forLangs("Y3", "Use my location asks for the permission, reads the address and fills the field", async ({ lang, t }) => {
    mockLocation.set({ position: { lng: 35.9, lat: 31.95 } });
    await atOfferRide(lang, t);
    await press(L.useMyLocation(t), 0);
    expect(mockLocation.asked()).toBe(1);
    const call = mockApi.calls("GET /geo/reverse")[0];
    expect(call?.query).toEqual({ lng: "35.9", lat: "31.95", lang });
    expect(valueOfLabel(L.start(t))).toBe(t("Al-Hariri Avenue, Amman", "شارع الرفيق، عمّان"));
  });

  forLangs("Y3b", "a refused permission, no position and a point outside Jordan are explained", async ({ lang, t }) => {
    mockLocation.answerWhenAsked = "denied";
    await atOfferRide(lang, t);
    await press(L.useMyLocation(t), 0);
    expect(hasText(/Location permission was not given|لم يتم منح إذن الموقع/)).toBe(true);
    expect(mockApi.calls("GET /geo/reverse")).toHaveLength(0);

    mockLocation.set({ permission: "granted", position: null });
    await press(L.useMyLocation(t), 0);
    expect(hasText(t("Your position is not available right now. Search for the place instead.", "موقعك غير متاح الآن. ابحث عن المكان بدلاً من ذلك."))).toBe(true);

    mockLocation.set({ position: { lng: 30, lat: 40 } });
    mockApi.on("GET /geo/reverse", 422, apiError("OUTSIDE_JORDAN"));
    await press(L.useMyLocation(t), 0);
    expect(hasText(t("EcoRide works inside Jordan only. Choose a place in Jordan.", "يعمل EcoRide داخل الأردن فقط. اختر مكاناً في الأردن."))).toBe(true);
  });

  forLangs("Y4", "with both places chosen the route, distance, time and estimated fare appear and the map draws them", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    expect(hasText(t("Choose the start, every stop and the destination to see the route.", "اختر الانطلاق وكل محطة والوجهة لعرض المسار."))).toBe(true);
    await choosePlace(L.start(t), typed.abdali(t), place("Abdali", lang).address);
    await choosePlace(L.end(t), typed.university(t), place("University", lang).address);
    expect(mockApi.calls("POST /geo/route")).toHaveLength(1);
    expect(mockApi.calls("POST /geo/route")[0]?.body).toEqual({ points: [{ lng: 35.9066, lat: 31.964 }, { lng: 35.873, lat: 32.014 }] });
    expect(hasText(t("8.4 km · 12 min", "8.4 km · 12 دقيقة"))).toBe(true);
    // 8.44 km at the electric rate of 0.040 JOD per km
    expect(hasText(/0\.34/)).toBe(true);
    expect(mockMaps.drawn().lines).toContain(2);
    expect(mockMaps.drawn().tiles.at(-1)).toContain("{z}/{x}/{y}");
  });

  forLangs("Y4b", "a route that cannot be found is explained", async ({ lang, t }) => {
    mockApi.on("POST /geo/route", 422, apiError("NO_ROUTE"));
    await atOfferRide(lang, t);
    await choosePlace(L.start(t), typed.abdali(t), place("Abdali", lang).address);
    await choosePlace(L.end(t), typed.university(t), place("University", lang).address);
    expect(hasText(t("No road route was found between these places. Check them or change a stop.", "لم يتم العثور على طريق بين هذه الأماكن. تحقق منها أو غيّر محطة."))).toBe(true);
  });

  forLangs("Y5", "up to 5 stops can be added in order and each can be removed", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    for (let n = 1; n <= 5; n++) await press(L.addStop(t));
    expect(hasText(L.addStop(t))).toBe(false);
    expect(hasText(L.stop(t, 5))).toBe(true);
    await choosePlace(L.stop(t, 1), typed.shmeisani(t), place("Shmeisani", lang).address);
    await choosePlace(L.stop(t, 2), typed.sweileh(t), place("Sweileh", lang).address);
    await press(t("Remove", "إزالة"), 0);
    // the stops move up: the second one is now the first
    expect(valueOfLabel(L.stop(t, 1))).toBe(place("Sweileh", lang).address);
    expect(hasText(L.stop(t, 5))).toBe(false);
    expect(hasText(L.addStop(t))).toBe(true);
  });

  forLangs("Y5b", "the route goes through the stops in order", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    await choosePlace(L.start(t), typed.abdali(t), place("Abdali", lang).address);
    await press(L.addStop(t));
    await choosePlace(L.stop(t, 1), typed.shmeisani(t), place("Shmeisani", lang).address);
    await choosePlace(L.end(t), typed.university(t), place("University", lang).address);
    const body = mockApi.calls("POST /geo/route").at(-1)?.body as { points: { lng: number }[] };
    expect(body.points.map((point) => point.lng)).toEqual([35.9066, 35.895, 35.873]);
    expect(hasText(t("16.9 km · 24 min", "16.9 km · 24 دقيقة"))).toBe(true);
    expect(mockMaps.drawn().markers.map((marker) => marker.title)).toContain(t("Stop 1", "المحطة 1"));
  });

  forLangs("Y6", "the form is checked in order and nothing is sent", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    const notice = {
      start: t("Choose the start location.", "اختر موقع الانطلاق."),
      stop: t("Choose a place for every stop, or remove the empty one.", "اختر مكاناً لكل محطة أو احذف المحطة الفارغة."),
      end: t("Choose the destination.", "اختر الوجهة."),
      departure: t("Choose the departure date and time.", "اختر تاريخ المغادرة ووقتها."),
      window: t("The departure must be between 90 minutes and 7 days from now.", "يجب أن تكون المغادرة بعد 90 دقيقة إلى 7 أيام من الآن."),
      seats: t("Enter the seats for passengers: 1 to 3.", "أدخل مقاعد الركاب: من 1 إلى 3."),
    };
    await press(L.publish(t));
    expect(hasText(notice.start)).toBe(true);
    await choosePlace(L.start(t), typed.abdali(t), place("Abdali", lang).address);
    await press(L.addStop(t));
    await press(L.publish(t));
    expect(hasText(notice.stop)).toBe(true);
    await press(t("Remove", "إزالة"));
    await press(L.publish(t));
    expect(hasText(notice.end)).toBe(true);
    await choosePlace(L.end(t), typed.university(t), place("University", lang).address);
    await press(L.publish(t));
    expect(hasText(notice.departure)).toBe(true);
    // 30 minutes ahead is too soon; 8 days ahead is too far; both are refused before any request
    for (const minutes of [30, 8 * 24 * 60]) {
      mockDatePicker.willPick(new Date(Date.now() + minutes * 60_000));
      await pressLabel(L.departure(t));
      await press(L.publish(t));
      expect(hasText(notice.window)).toBe(true);
    }
    mockDatePicker.willPick(DEPARTURE);
    await pressLabel(L.departure(t));
    // the seats: a whole number from 1 to the vehicle's seats minus the driver (4 - 1)
    for (const bad of ["", "   ", "abc", "0", "-1", "2.5", "4", "9"]) {
      await typeInto(L.seats(t), bad);
      await press(L.publish(t));
      expect(hasText(notice.seats)).toBe(true);
    }
    expect(mockApi.calls("POST /rides")).toHaveLength(0);
  });

  forLangs("Y7", "publishing sends the ride, opens Driver home with the new ride and clears the draft", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    await choosePlace(L.start(t), typed.abdali(t), place("Abdali", lang).address);
    await press(L.addStop(t));
    await choosePlace(L.stop(t, 1), typed.shmeisani(t), place("Shmeisani", lang).address);
    await choosePlace(L.end(t), typed.university(t), place("University", lang).address);
    mockDatePicker.willPick(DEPARTURE);
    await pressLabel(L.departure(t));
    await typeInto(L.seats(t), "3");
    await press(L.publish(t));
    const sent = mockApi.calls("POST /rides");
    expect(sent).toHaveLength(1);
    expect(sent[0]?.body).toEqual({
      start: place("Abdali", lang),
      end: place("University", lang),
      stops: [place("Shmeisani", lang)],
      departureAt: "2026-12-14T07:30:00.000Z",
      seats: 3,
    });
    expect(isAt.driverHome(t)).toBe(true);
    expect(hasText(t("Your ride is published.", "تم نشر رحلتك."))).toBe(true);
    expect(hasText(place("Abdali", lang).address)).toBe(true);
    // the draft is empty for the next ride
    await press(t("Create new ride", "إنشاء رحلة جديدة"));
    expect(valueOfLabel(L.start(t))).toBe("");
    expect(valueOfLabel(L.seats(t))).toBe("");
  });

  forLangs("Y8", "each refusal of the server is shown in words and the draft stays", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    await fillRide(lang, t);
    const cases: [Parameters<typeof apiError>[0], string][] = [
      ["SCHEDULE_OVERLAP", t("This ride overlaps another ride or an accepted booking of yours.", "تتداخل هذه الرحلة مع رحلة أخرى أو حجز مقبول لديك.")],
      ["ACTIVE_RIDE_LIMIT", t("You already have 4 active rides. Finish or cancel one first.", "لديك 4 رحلات نشطة بالفعل. أنهِ إحداها أو ألغِها أولاً.")],
      ["STOP_DETOUR_TOO_LONG", t("A stop adds more than 15 km to the route. Choose a stop closer to the way.", "إحدى المحطات تضيف أكثر من 15 كم إلى المسار. اختر محطة أقرب إلى الطريق.")],
      ["RIDE_AFTER_REVERIFICATION", t("The ride leaves after your documents expire. Send renewed documents or choose an earlier day.", "تغادر الرحلة بعد انتهاء وثائقك. أرسل وثائق مجددة أو اختر يوماً أبكر.")],
      ["ROUTING_UNAVAILABLE", t("The route service is not available right now. Try again in a moment.", "خدمة المسارات غير متاحة الآن. حاول بعد قليل.")],
      ["VEHICLE_CHANGE_PENDING", t("A vehicle change is already waiting for review.", "هناك تغيير للمركبة بانتظار المراجعة بالفعل.")],
    ];
    for (const [code, text] of cases) {
      mockApi.on("POST /rides", code === "ROUTING_UNAVAILABLE" ? 503 : 422, apiError(code));
      await press(L.publish(t));
      expect(hasText(text)).toBe(true);
      expect(isAt.offerRide(t)).toBe(true);
    }
    expect(valueOfLabel(L.start(t))).toBe(place("Abdali", lang).address);
    expect(valueOfLabel(L.seats(t))).toBe("2");
  });

  forLangs("Y8b", "a balance under the driver minimum is explained with a link to the wallet", async ({ lang, t }) => {
    await atOfferRide(lang, t);
    await fillRide(lang, t);
    mockApi.on("POST /rides", 422, apiError("BALANCE_BELOW_DRIVER_MINIMUM", { required: "5.00", available: "2.00" }));
    await press(L.publish(t));
    expect(hasText(t("Your available balance is below the driver minimum. Top up your wallet to offer a ride.", "رصيدك المتاح أقل من الحد الأدنى للسائق. اشحن محفظتك لعرض رحلة."))).toBe(true);
    await press(t("Charge account", "شحن المحفظة"));
    expect(isAt.wallet(t)).toBe(true);
  });

  forLangs("Y9", "a balance under the minimum explains it before the form and disables publishing", async ({ lang, t }) => {
    mockApi.on("GET /wallet", 200, { data: wallet({ available: "2.00", canOfferRides: false }) });
    await atOfferRide(lang, t);
    expect(hasText(t("Your available balance is below the driver minimum, so you cannot offer a ride yet. Top up your wallet first.", "رصيدك المتاح أقل من الحد الأدنى للسائق، لذلك لا يمكنك عرض رحلة بعد. اشحن محفظتك أولاً."))).toBe(true);
    await fillRide(lang, t);
    await press(L.publish(t));
    expect(mockApi.calls("POST /rides")).toHaveLength(0);
    await press(t("Charge account", "شحن المحفظة"));
    expect(isAt.wallet(t)).toBe(true);
  });

  forLangs("Y9b", "a vehicle change waiting for review blocks new rides", async ({ lang, t }) => {
    mockApi.on("GET /driver/profile", 200, { data: driverProfile({ pendingVehicle: { plateNumber: "99-99999", model: "Tesla 3", color: "Red", type: "electric", seatCapacity: 5 }, pendingItem: "vehicle_change" }) });
    await atOfferRide(lang, t);
    expect(hasText(t("A vehicle change is waiting for review. You cannot offer new rides until it is decided.", "تغيير المركبة بانتظار المراجعة. لا يمكنك عرض رحلات جديدة حتى يصدر القرار."))).toBe(true);
    await fillRide(lang, t);
    await press(L.publish(t));
    expect(mockApi.calls("POST /rides")).toHaveLength(0);
  });

  forLangs("Y10", "My ride shows the details and the seats can be edited before any acceptance", async ({ lang, t }) => {
    withRide(driverRide({ counts: { pending: 2, accepted: 0, onBoard: 0 } }));
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    expect(hasText(t("8.4 km · 12 min", "8.4 km · 12 دقيقة")) || hasText(/8\.4 km/)).toBe(true);
    expect(hasText(t("Pending requests", "طلبات معلّقة"))).toBe(true);
    await press(t("Edit ride", "تعديل الرحلة"));
    expect(hasText(/A passenger was accepted|تم قبول راكب/)).toBe(false);
    await typeInto(L.seats(t), "2");
    await press(t("Save changes", "حفظ التغييرات"));
    const sent = mockApi.calls("PATCH /rides/7");
    expect(sent).toHaveLength(1);
    expect(sent[0]?.body).toEqual({ seats: 2 });
    expect(hasText(t("The ride was updated. Passengers were told.", "تم تحديث الرحلة وإبلاغ الركاب."))).toBe(true);
  });

  forLangs("Y10b", "nothing changed is not sent; a new departure is", async ({ lang, t }) => {
    withRide();
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    await press(t("Edit ride", "تعديل الرحلة"));
    await press(t("Save changes", "حفظ التغييرات"));
    expect(hasText(t("Nothing was changed.", "لم يتم تغيير أي شيء."))).toBe(true);
    expect(mockApi.calls("PATCH /rides/7")).toHaveLength(0);
    mockDatePicker.willPick(new Date("2026-12-15T08:00:00Z"));
    await pressLabel(L.departure(t));
    await press(t("Save changes", "حفظ التغييرات"));
    expect(mockApi.calls("PATCH /rides/7")[0]?.body).toEqual({ departureAt: "2026-12-15T08:00:00.000Z" });
  });

  forLangs("Y10c", "after an acceptance only the seats can change, and only upwards", async ({ lang, t }) => {
    withRide(driverRide({ seatsTotal: 2, seatsAvailable: 1, counts: { pending: 0, accepted: 1, onBoard: 0 } }));
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    await press(t("Edit ride", "تعديل الرحلة"));
    expect(hasText(/A passenger was accepted, so the route and the time are fixed/) || hasText(/تم قبول راكب، لذلك المسار والوقت ثابتان/)).toBe(true);
    expect(hasText(L.addStop(t))).toBe(false);
    expect(hasText(L.useMyLocation(t))).toBe(false);
    await typeInto(L.seats(t), "1");
    await press(t("Save changes", "حفظ التغييرات"));
    expect(hasText(t("Enter the seats for passengers: 2 to 3.", "أدخل مقاعد الركاب: من 2 إلى 3."))).toBe(true);
    expect(mockApi.calls("PATCH /rides/7")).toHaveLength(0);
    await typeInto(L.seats(t), "3");
    await press(t("Save changes", "حفظ التغييرات"));
    expect(mockApi.calls("PATCH /rides/7")[0]?.body).toEqual({ seats: 3 });
  });

  forLangs("Y10d", "a refused edit is shown in words", async ({ lang, t }) => {
    withRide();
    mockApi.on("PATCH /rides/{id}", 409, apiError("RIDE_LOCKED_AFTER_ACCEPTANCE"));
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    await press(t("Edit ride", "تعديل الرحلة"));
    await typeInto(L.seats(t), "2");
    await press(t("Save changes", "حفظ التغييرات"));
    expect(hasText(/only the seats can change|يمكن تغيير المقاعد فقط/)).toBe(true);
  });

  forLangs("Y11", "cancelling shows the cost first, needs a reason and returns to Driver home", async ({ lang, t }) => {
    withRide();
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    await press(t("Cancel ride", "إلغاء الرحلة"));
    expect(mockApi.calls("GET /rides/7/cancellation-preview")).toHaveLength(1);
    expect(hasText(t("Cancel this ride?", "إلغاء هذه الرحلة؟"))).toBe(true);
    expect(hasText(/^Free cancellation|^إلغاء مجاني/)).toBe(true);
    // no reason yet: the button does nothing
    await press(t("Cancel the ride", "إلغاء الرحلة"));
    expect(mockApi.calls("POST /rides/7/cancel")).toHaveLength(0);
    await press(t("Emergency", "حالة طارئة"));
    await press(t("Cancel the ride", "إلغاء الرحلة"));
    expect(mockApi.calls("POST /rides/7/cancel")[0]?.body).toEqual({ reasonCode: "EMERGENCY" });
    expect(isAt.driverHome(t)).toBe(true);
    expect(hasText(t("The ride was cancelled.", "تم إلغاء الرحلة."))).toBe(true);
  });

  forLangs("Y11b", "a late cancellation shows the compensation", async ({ lang, t }) => {
    withRide();
    mockApi.on("GET /rides/{id}/cancellation-preview", 200, { data: { late: true, affectedPassengers: 2, compensationPerPassenger: "1.00", compensationTotal: "2.00" } });
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    await press(t("Cancel ride", "إلغاء الرحلة"));
    expect(hasText(/late cancellation|إلغاء متأخر/)).toBe(true);
    expect(hasText(/1\.00 JOD to each accepted passenger \(2, 2\.00 JOD in total\)|1\.00 دينار لكل راكب مقبول \(2، المجموع 2\.00 دينار\)/)).toBe(true);
    await press(t("Keep the ride", "الإبقاء على الرحلة"));
    expect(isAt.driverRide(t)).toBe(true);
    expect(mockApi.calls("POST /rides/7/cancel")).toHaveLength(0);
  });

  forLangs("Y11c", "a ride that already started cannot be cancelled", async ({ lang, t }) => {
    withRide();
    mockApi.on("GET /rides/{id}/cancellation-preview", 409, apiError("RIDE_ALREADY_STARTED"));
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    await press(t("Cancel ride", "إلغاء الرحلة"));
    expect(hasText(t("The ride has already started.", "بدأت الرحلة بالفعل."))).toBe(true);
    expect(isAt.driverRide(t)).toBe(true);
  });

  forLangs("Y12", "ride:updated reloads the open ride and the list; another ride changes nothing", async ({ lang, t }) => {
    withRide();
    await atDriverHome(lang, t);
    await press(t("Open", "فتح"));
    expect(mockApi.calls("GET /rides/7")).toHaveLength(1);
    await serverEmit("ride:updated", { rideId: 99, status: "full", seatsAvailable: 0 });
    expect(mockApi.calls("GET /rides/7")).toHaveLength(1);
    mockApi.on("GET /rides/{id}", 200, { data: driverRide({ status: "full", seatsAvailable: 0 }) });
    await serverEmit("ride:updated", { rideId: 7, status: "full", seatsAvailable: 0 });
    expect(mockApi.calls("GET /rides/7")).toHaveLength(2);
    expect(hasText(t("Full", "ممتلئة"))).toBe(true);
    expect(hasText(t("Edit ride", "تعديل الرحلة"))).toBe(true);
  });

  forLangs("Y12b", "the driver Map tab shows the route of the next ride", async ({ lang, t }) => {
    withRide();
    await atDriverHome(lang, t);
    await openTab(tabs.map(t));
    expect(isAt.mapDriver(t)).toBe(true);
    expect(hasText(place("Abdali").address)).toBe(true);
    expect(mockMaps.drawn().lines).toContain(2);
    await press(t("Open ride", "فتح الرحلة"));
    expect(isAt.driverRide(t)).toBe(true);
    await arrowBack(t);
    expect(isAt.mapDriver(t)).toBe(true);
  });
});
