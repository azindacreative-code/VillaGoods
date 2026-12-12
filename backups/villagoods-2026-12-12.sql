--
-- PostgreSQL database dump
--

\restrict QqtogNH74zfYanFcZq8s0n7MFqCKAmQGg27TnsEJpknG3XcT2jwd9rW0lsOZg9h

-- Dumped from database version 17.11
-- Dumped by pg_dump version 18.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: AdminRole; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."AdminRole" AS ENUM (
    'SUPER_ADMIN',
    'ADMIN',
    'STAFF'
);


--
-- Name: DayType; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."DayType" AS ENUM (
    'WEEKDAY',
    'FRIDAY',
    'SATURDAY'
);


--
-- Name: PaymentMethod; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."PaymentMethod" AS ENUM (
    'BANK_TRANSFER',
    'QRIS',
    'CASH',
    'E_WALLET'
);


--
-- Name: ReservationStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ReservationStatus" AS ENUM (
    'PENDING',
    'CONFIRMED',
    'CANCELLED'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Admin; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Admin" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    role public."AdminRole" DEFAULT 'ADMIN'::public."AdminRole" NOT NULL,
    "createAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: Reservation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Reservation" (
    id text NOT NULL,
    "villaId" text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    "checkIn" date NOT NULL,
    "checkOut" date NOT NULL,
    "phoneNum" text NOT NULL,
    "guestCount" integer NOT NULL,
    notes text,
    "estimateTotal" integer NOT NULL,
    "paymentMethod" public."PaymentMethod" NOT NULL,
    status public."ReservationStatus" DEFAULT 'PENDING'::public."ReservationStatus" NOT NULL,
    "expiredAt" timestamp(3) without time zone NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: Villa; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Villa" (
    id text NOT NULL,
    name text NOT NULL,
    location text,
    guests integer NOT NULL,
    beds integer,
    bedrooms integer,
    bathrooms integer,
    facilities text[] DEFAULT ARRAY[]::text[],
    images text[] DEFAULT ARRAY[]::text[],
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    coordinate text
);


--
-- Name: VillaBlockedDates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."VillaBlockedDates" (
    id text NOT NULL,
    "villaId" text NOT NULL,
    "startDate" date NOT NULL,
    "endDate" date NOT NULL,
    reason text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: VillaPrice; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."VillaPrice" (
    id text NOT NULL,
    "villaId" text NOT NULL,
    "dayType" public."DayType" NOT NULL,
    price integer NOT NULL
);


--
-- Name: VillaRatting; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."VillaRatting" (
    id text NOT NULL
);


--
-- Name: VillaRiview; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."VillaRiview" (
    id text NOT NULL
);


--
-- Name: VillaSpesialPrice; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."VillaSpesialPrice" (
    id text NOT NULL
);


--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Data for Name: Admin; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Admin" (id, name, email, "passwordHash", role, "createAt") FROM stdin;
cmwew7e3o0002xwfmqcuo62rr	Admin	Admin@mail.com	$2b$12$T1qi1yysV42msTTZa9rDBubkITT86bN8osF2eO0WXq5E/F.07eo4.	ADMIN	2026-11-13 11:27:43.908
\.


--
-- Data for Name: Reservation; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Reservation" (id, "villaId", name, email, "checkIn", "checkOut", "phoneNum", "guestCount", notes, "estimateTotal", "paymentMethod", status, "expiredAt", "createdAt", "updatedAt") FROM stdin;
cmwpymafh0001xstxt8vt61gq	cmwg4oefv000gmcfmwlserf1y	Test	Test@gmail.com	2026-12-01	2026-12-04	62088321312312	7	test	4800000	QRIS	CANCELLED	2026-11-21 05:50:45.174	2026-11-21 05:20:46.157	2026-12-05 03:37:23.648
cmxerp5rq000008jrjdl17b19	cmwg4y9mp000omcfm9t7qorxr	test	test@gmail.com	2026-12-10	2026-12-13	08888888888	1	testing-developer	6100000	BANK_TRANSFER	CANCELLED	2026-12-08 14:31:14.84	2026-12-08 14:01:17.174	2026-12-10 03:13:06.829
cmxexrr3f000008juke267j7w	cmwg4t66i000kmcfm996tocff	adillah rahman	adillah.rahman00@gmail.com	2026-12-25	2026-12-26	+6285693850559	1	\N	2300000	BANK_TRANSFER	CANCELLED	2026-12-08 17:21:13.532	2026-12-08 16:51:15.819	2026-12-10 03:13:06.829
cmxizcbcy000008jwbxhxpydk	cmwg5x0a2001omcfmxw9hgtfj	Muhammad Yusuf	yusufaditya464@gmail.com	2026-12-29	2026-12-30	+6283862146962	1	\N	950000	CASH	CANCELLED	2026-12-11 13:16:18.176	2026-12-11 12:46:19.522	2026-12-12 00:23:55.671
\.


--
-- Data for Name: Villa; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Villa" (id, name, location, guests, beds, bedrooms, bathrooms, facilities, images, "createdAt", "updatedAt", coordinate) FROM stdin;
cmwg5abzu0010mcfmgmvhhn0i	VILLA HOLIC	Cibeureum, Kec. Cisarua, Kabupaten Bogor	25	\N	3	4	{SmartTV,ChillSpace,"Parkiran Umum","Private Pool",Billiard,"Area Api Unggun",Playground}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562757/IMG_6466.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562757/IMG_6468.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562758/IMG_6470.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562756/IMG_6465.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562759/IMG_6467.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562759/IMG_6469.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562759/IMG_6471.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562760/IMG_6474.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562760/IMG_6472.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562760/IMG_6473.jpg}	2026-11-14 08:29:43.866	2026-12-10 07:13:07.484	-6.710243896066534, 106.95205953929148
cmwg4t66i000kmcfm996tocff	VILLA AZAHRA	Batu Layang, Kec. Cisarua, Kabupaten Bogor	40	\N	6	6	{SmartTv,"Karaoke Set","Chill Space","Parkiran Umum","Private Pool","Kitchen Set","BBQ Space"}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562758/IMG_6437.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562751/IMG_6432.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562750/IMG_6438.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562749/IMG_6435.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562753/IMG_6429.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562751/IMG_6436.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562746/IMG_6430.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562748/IMG_6434.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562749/IMG_6433.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562746/IMG_6431.jpg}	2026-11-14 08:16:23.178	2026-12-10 07:14:43.004	-6.6737072440241585, 106.94429483437379
cmwg56bki000wmcfmi6cmbt0i	VILLA DAFFA	Tugu Sel., Kec. Cisarua, Kabupaten Bogor	25	\N	4	4	{"Water Heater","BBQ Space",Billiard,"Mini Garden",Parkiran,SmartTV,Karaoke,"Private Pool","Coffe Space"}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562773/IMG_6460.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562773/IMG_6461.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562773/IMG_6463.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562773/IMG_6462.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562774/IMG_6464.jpg}	2026-11-14 08:26:36.69	2026-12-10 07:19:14.378	-6.700896800101935, 106.95733274417792
cmwg4y9mp000omcfm9t7qorxr	VILLA AZINDA	Kec. Cisarua, Kabupaten Bogor	25	\N	4	4	{SmartTV,ChillSpace,"Parkiran Umum","Private Pool",Billiard,"Area Api Unggun"}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441276/IMG_6242.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441276/IMG_6250.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441276/IMG_6243.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441276/IMG_6240.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441275/IMG_6231.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441276/IMG_6247.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441277/IMG_6251.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441278/IMG_6253.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441278/IMG_6256.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441278/IMG_6255.jpg}	2026-11-14 08:20:20.929	2026-12-10 07:36:46.478	-6.674768789966417, 106.94550842698646
cmwg518m7000smcfmpmbtk8rc	VILLA CHALA	Cipayung Datar, Megamendung, Bogor Regency	40	\N	6	4	{SmartTV,ChillSpace,"Parkiran Umum","Private Pool",Billiard,pemancingan,Ac}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562760/IMG_6442.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562760/IMG_6443.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562761/IMG_6444.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562762/IMG_6453.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562762/IMG_6454.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562762/IMG_6455.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562764/IMG_6456.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562764/IMG_6457.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562764/IMG_6459.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562765/IMG_6458.jpg}	2026-11-14 08:22:39.583	2026-12-10 06:54:25.856	-6.645732128445327, 106.88783228962926
cmwg5ll85001cmcfm582v70zp	VILLA PICA PICA	Kec. Cisarua, Kabupaten Bogor	40	\N	5	2	{SmartTV,ChillSpace,"Parkiran Umum","Private Pool",Billiard,"Area Api Unggun","Bebas berisik 24 jam"}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562771/IMG_6493.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562770/IMG_6492.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562770/IMG_6490.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562769/IMG_6491.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562771/IMG_6495.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562771/IMG_6494.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562772/IMG_6496.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562772/IMG_6497.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562772/IMG_6498.jpg}	2026-11-14 08:38:29.045	2026-12-10 07:32:37.952	-6.682644993155616, 106.97131660670867
cmwg5x0a2001omcfmxw9hgtfj	VILLA STECU	Kec. Cisarua, Kabupaten Bogor	25	\N	4	4	{"Water Heater","BBQ Space","Mini Garden",Parkiran,SmartTV,Karaoke,"Private Pool","Coffe Space","api unggun"}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562750/IMG_6421.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562752/IMG_6422.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562754/IMG_6425.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562747/IMG_6426.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562749/IMG_6427.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562750/IMG_6428.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562745/IMG_6423.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562745/IMG_6420.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562745/IMG_6424.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562744/IMG_6418.jpg}	2026-11-14 08:47:21.771	2026-12-10 08:32:54.585	-6.690459817238818, 106.95891822807374
cmwg4oefv000gmcfmwlserf1y	VILLA ANYA	Kec. Megamendung, Kabupaten Bogor	25	\N	4	2	{SmartTv,"PlayStation 3","Chill Space","Parkiran Umum",PrivatePool,Billiard,AreaBBQ}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441271/IMG_5980.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441270/IMG_5984.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441281/IMG_6043.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441278/IMG_6049.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441278/IMG_6050.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441270/IMG_6044.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441269/IMG_6046.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441269/IMG_5981.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441269/IMG_6059.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441269/IMG_6038.jpg}	2026-11-14 08:12:40.603	2026-12-10 06:40:47.246	-6.673598123598157, 106.89680519254294
cmwg5t4cj001kmcfm81hdljar	VILLA SHERLY	Kec. Cisarua, Kabupaten Bogor	15	\N	3	3	{"Water Heater","BBQ Space",Billiard,"Coffe Space",Parkiran,SmartTV,Karaoke,PrivatePool}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562765/IMG_6499.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562767/IMG_6504.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562770/IMG_6508.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562768/IMG_6507.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562768/IMG_6506.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562767/IMG_6505.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562767/IMG_6502.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562765/IMG_6501.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562766/IMG_6500.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562766/IMG_6503.jpg}	2026-11-14 08:44:20.419	2026-12-11 08:15:28.832	-6.6707999700222675, 106.9561447767861
cmwg5icnf0018mcfmbcaoujbq	VILLA MZ	Kec. Megamendung, Kabupaten Bogor	35	\N	5	5	{"Water Heater","BBQ Space",Billiard,"Mini Garden",Parkiran,SmartTv,Karaoke,"Private Pool","Api unggun"}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562755/IMG_6486.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562755/IMG_6484.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562757/IMG_6485.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562754/IMG_6480.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562757/IMG_6487.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562755/IMG_6481.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562752/IMG_6475.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562753/IMG_6479.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562754/IMG_6478.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562751/IMG_6477.jpg}	2026-11-14 08:35:57.963	2026-12-10 07:06:38.693	-6.68400265203109, 106.90154801670268
cmwg479k70004mcfm0reqvkjy	VILLA BUBU	Kec. Cisarua, Kabupaten Bogor	20	\N	4	4	{SmartTV,"Chill Space","Parkiran Umum","Private Pool",Billiard,"Area BBQ","View 3 pegunungan"}	{https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441273/IMG_6204.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441274/IMG_6213.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441274/IMG_6216.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441274/IMG_6219.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441274/IMG_6214.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441273/IMG_6210.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441272/IMG_6206.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441272/IMG_6212.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441271/IMG_6207.jpg,https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441269/IMG_6201.jpg}	2026-11-14 07:59:21.127	2026-12-10 06:57:05.803	-6.6710825919493875, 106.9563408588903
\.


--
-- Data for Name: VillaBlockedDates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."VillaBlockedDates" (id, "villaId", "startDate", "endDate", reason, "createdAt") FROM stdin;
cmxin0kax000008l6cvn20dnn	cmwg5abzu0010mcfmgmvhhn0i	2026-12-05	2026-12-06	Sudah dipesan	2026-12-11 07:01:15.849
cmxin0wmu000108l6mslzva9n	cmwg5abzu0010mcfmgmvhhn0i	2026-12-06	2026-12-07	Sudah dipesan	2026-12-11 07:01:31.83
cmxio6ti4000j07lb762rnbil	cmwg518m7000smcfmpmbtk8rc	2026-12-21	2026-12-22	Sudah dipesan	2026-12-11 07:34:07.324
cmxio7rrp000k07lbo4x62dob	cmwg5ll85001cmcfm582v70zp	2026-12-10	2026-12-18	Sudah dipesan	2026-12-11 07:34:51.733
cmxio8aye000l07lbv4gtv19k	cmwg5ll85001cmcfm582v70zp	2026-12-04	2026-12-07	Sudah dipesan	2026-12-11 07:35:16.598
cmxind5em000208i741s54pkg	cmwg5abzu0010mcfmgmvhhn0i	2026-12-11	2026-12-12	Sudah dipesan	2026-12-11 07:11:03.07
cmxind8yr000308i7kxkdm6ts	cmwg5abzu0010mcfmgmvhhn0i	2026-12-12	2026-12-13	Sudah dipesan	2026-12-11 07:11:07.683
cmxindd7q000408i7amzl97d6	cmwg5abzu0010mcfmgmvhhn0i	2026-12-13	2026-12-14	Sudah dipesan	2026-12-11 07:11:13.19
cmxindlxy000508i7bixdmi5d	cmwg5abzu0010mcfmgmvhhn0i	2026-12-15	2026-12-16	Sudah dipesan	2026-12-11 07:11:24.502
cmxindp3c000608i7gmc7k70i	cmwg5abzu0010mcfmgmvhhn0i	2026-12-16	2026-12-17	Sudah dipesan	2026-12-11 07:11:28.584
cmxindt60000708i7wf1suoi7	cmwg5abzu0010mcfmgmvhhn0i	2026-12-17	2026-12-18	Sudah dipesan	2026-12-11 07:11:33.864
cmxine8b8000808i7mxy59icj	cmwg5abzu0010mcfmgmvhhn0i	2026-12-19	2026-12-20	Sudah dipesan	2026-12-11 07:11:53.492
cmxinee7b000908i7y4lur3ms	cmwg5abzu0010mcfmgmvhhn0i	2026-12-25	2026-12-26	Sudah dipesan	2026-12-11 07:12:01.127
cmxins9rm000208l6382mhamo	cmwg5abzu0010mcfmgmvhhn0i	2026-12-26	2026-12-27	Sudah dipesan	2026-12-11 07:22:48.562
cmxint817000308l6n371dmey	cmwg4t66i000kmcfm996tocff	2026-12-01	2026-12-02	Sudah dipesan	2026-12-11 07:23:32.971
cmxintgt6000408l6gtlzlc0a	cmwg4t66i000kmcfm996tocff	2026-12-03	2026-12-05	Sudah dipesan	2026-12-11 07:23:44.346
cmxintml1000508l62ywh43oa	cmwg4t66i000kmcfm996tocff	2026-12-05	2026-12-06	Sudah dipesan	2026-12-11 07:23:51.829
cmxinty5x000a08i76lkgrkx6	cmwg4t66i000kmcfm996tocff	2026-12-06	2026-12-07	Sudah dipesan	2026-12-11 07:24:06.837
cmxinvj1m000b08i7l7teihf4	cmwg4t66i000kmcfm996tocff	2026-12-09	2026-12-20	Sudah dipesan	2026-12-11 07:25:20.554
cmxinw1jx000c08i7x3081hdw	cmwg4t66i000kmcfm996tocff	2026-12-22	2026-12-23	Sudah dipesan	2026-12-11 07:25:44.542
cmxinw5ch000d08i7abki3twj	cmwg4t66i000kmcfm996tocff	2026-12-25	2026-12-26	Sudah dipesan	2026-12-11 07:25:49.457
cmxinw8hr000e08i7rcobk6uu	cmwg4t66i000kmcfm996tocff	2026-12-26	2026-12-27	Sudah dipesan	2026-12-11 07:25:53.535
cmxinwmmd000f08i7q4en54g4	cmwg4t66i000kmcfm996tocff	2026-12-28	2026-12-30	Sudah dipesan	2026-12-11 07:26:11.845
cmxinxexo000g08i71pjr2bsh	cmwg56bki000wmcfmi6cmbt0i	2026-12-01	2026-12-02	Sudah dipesan	2026-12-11 07:26:48.54
cmxinxhe0000h08i7h178gmzk	cmwg56bki000wmcfmi6cmbt0i	2026-12-04	2026-12-05	Sudah dipesan	2026-12-11 07:26:51.72
cmxinxkpx000i08i719fqqco1	cmwg56bki000wmcfmi6cmbt0i	2026-12-05	2026-12-06	Sudah dipesan	2026-12-11 07:26:56.037
cmxiny4sk000j08i7ga7xmqe7	cmwg56bki000wmcfmi6cmbt0i	2026-12-06	2026-12-09	Sudah dipesan	2026-12-11 07:27:22.052
cmxinyedp000k08i7v1zz2muy	cmwg56bki000wmcfmi6cmbt0i	2026-12-10	2026-12-11	Sudah dipesan	2026-12-11 07:27:34.477
cmxinyh3v000l08i7hmor4aif	cmwg56bki000wmcfmi6cmbt0i	2026-12-12	2026-12-13	Sudah dipesan	2026-12-11 07:27:38.011
cmxinysiw000608l6smxlc1ka	cmwg56bki000wmcfmi6cmbt0i	2026-12-13	2026-12-16	Sudah dipesan	2026-12-11 07:27:52.808
cmxinzgs4000708l6y239t427	cmwg56bki000wmcfmi6cmbt0i	2026-12-16	2026-12-18	Sudah dipesan	2026-12-11 07:28:24.244
cmxinzs5b000808l6zf0b7s15	cmwg56bki000wmcfmi6cmbt0i	2026-12-19	2026-12-20	Sudah dipesan	2026-12-11 07:28:38.975
cmxinzvhu000m08i7j1ihug5d	cmwg56bki000wmcfmi6cmbt0i	2026-12-26	2026-12-27	Sudah dipesan	2026-12-11 07:28:43.314
cmxio0c3b000n08i7589ezcue	cmwg56bki000wmcfmi6cmbt0i	2026-12-25	2026-12-26	Sudah dipesan	2026-12-11 07:29:04.824
cmxio0io6000o08i7eyaq22zm	cmwg56bki000wmcfmi6cmbt0i	2026-12-21	2026-12-22	Sudah dipesan	2026-12-11 07:29:13.35
cmxio0lpy000p08i7qk33igs1	cmwg56bki000wmcfmi6cmbt0i	2026-12-31	2027-01-01	Sudah dipesan	2026-12-11 07:29:17.302
cmxio1hc4000q08i74beabdo7	cmwg4y9mp000omcfm9t7qorxr	2026-12-04	2026-12-05	Sudah dipesan	2026-12-11 07:29:58.276
cmxio1lhc000908l6vvpnmxnb	cmwg4y9mp000omcfm9t7qorxr	2026-12-11	2026-12-12	Sudah dipesan	2026-12-11 07:30:03.648
cmxio1opx000a08l6pscuopmh	cmwg4y9mp000omcfm9t7qorxr	2026-12-18	2026-12-19	Sudah dipesan	2026-12-11 07:30:07.845
cmxio1s3c000b08l6u7utudll	cmwg4y9mp000omcfm9t7qorxr	2026-12-25	2026-12-26	Sudah dipesan	2026-12-11 07:30:12.216
cmxio1vf5000c08l6mi05qbvb	cmwg4y9mp000omcfm9t7qorxr	2026-12-05	2026-12-06	Sudah dipesan	2026-12-11 07:30:16.529
cmxio1z90000007lbzthk12dr	cmwg4y9mp000omcfm9t7qorxr	2026-12-12	2026-12-13	Sudah dipesan	2026-12-11 07:30:21.492
cmxio22jr000107lb7fwtjc6l	cmwg4y9mp000omcfm9t7qorxr	2026-12-19	2026-12-20	Sudah dipesan	2026-12-11 07:30:25.767
cmxio25w0000207lbvxrw3jpj	cmwg4y9mp000omcfm9t7qorxr	2026-12-26	2026-12-27	Sudah dipesan	2026-12-11 07:30:30.096
cmxio2utg000307lbwknadrqq	cmwg4y9mp000omcfm9t7qorxr	2026-12-16	2026-12-17	Sudah dipesan	2026-12-11 07:31:02.404
cmxio2xgp000407lbc1r94z7y	cmwg4y9mp000omcfm9t7qorxr	2026-12-17	2026-12-18	Sudah dipesan	2026-12-11 07:31:05.833
cmxio30u0000507lbjtpe3bb8	cmwg4y9mp000omcfm9t7qorxr	2026-12-02	2026-12-03	Sudah dipesan	2026-12-11 07:31:10.2
cmxio3fa2000607lb8yele2vb	cmwg4y9mp000omcfm9t7qorxr	2026-12-06	2026-12-07	Sudah dipesan	2026-12-11 07:31:28.922
cmxio3i5z000707lb6qql4j21	cmwg4y9mp000omcfm9t7qorxr	2026-12-13	2026-12-14	Sudah dipesan	2026-12-11 07:31:32.663
cmxio3tze000807lbcvqfw44d	cmwg4y9mp000omcfm9t7qorxr	2026-12-21	2026-12-22	Sudah dipesan	2026-12-11 07:31:47.978
cmxio4xq2000907lbjeype4d5	cmwg518m7000smcfmpmbtk8rc	2026-12-05	2026-12-06	Sudah dipesan	2026-12-11 07:32:39.482
cmxio51b5000a07lbqp52ebzk	cmwg518m7000smcfmpmbtk8rc	2026-12-12	2026-12-13	Sudah dipesan	2026-12-11 07:32:44.129
cmxio544s000b07lbgjf9k3j2	cmwg518m7000smcfmpmbtk8rc	2026-12-19	2026-12-20	Sudah dipesan	2026-12-11 07:32:47.789
cmxio57dk000c07lbjyp6tyf8	cmwg518m7000smcfmpmbtk8rc	2026-12-26	2026-12-27	Sudah dipesan	2026-12-11 07:32:51.992
cmxio5nnj000d07lbgjockuh5	cmwg518m7000smcfmpmbtk8rc	2026-12-17	2026-12-18	Sudah dipesan	2026-12-11 07:33:13.087
cmxio5qf9000e07lbgb2wfab3	cmwg518m7000smcfmpmbtk8rc	2026-12-18	2026-12-19	Sudah dipesan	2026-12-11 07:33:16.677
cmxio5xsr000f07lbr3op72ax	cmwg518m7000smcfmpmbtk8rc	2026-12-15	2026-12-16	Sudah dipesan	2026-12-11 07:33:26.235
cmxio6dfk000g07lbpdmurr8x	cmwg518m7000smcfmpmbtk8rc	2026-12-06	2026-12-08	Sudah dipesan	2026-12-11 07:33:46.496
cmxio6nap000h07lb1srgjtkg	cmwg518m7000smcfmpmbtk8rc	2026-12-13	2026-12-14	Sudah dipesan	2026-12-11 07:33:59.281
cmxio6q0h000i07lbow7wqscy	cmwg518m7000smcfmpmbtk8rc	2026-12-14	2026-12-15	Sudah dipesan	2026-12-11 07:34:02.801
cmxio8hs5000m07lbasmdo6be	cmwg5ll85001cmcfm582v70zp	2026-12-01	2026-12-03	Sudah dipesan	2026-12-11 07:35:25.445
cmxio8v1w000n07lbygez8p1q	cmwg5ll85001cmcfm582v70zp	2026-12-24	2026-12-27	Sudah dipesan	2026-12-11 07:35:42.644
cmxio924n000o07lbtag9uy42	cmwg5ll85001cmcfm582v70zp	2026-12-28	2026-12-29	Sudah dipesan	2026-12-11 07:35:51.815
cmxio9w8y000p07lbfih7hgc5	cmwg5x0a2001omcfmxw9hgtfj	2026-12-15	2026-12-20	Sudah dipesan	2026-12-11 07:36:30.85
cmxioaakq000q07lbmklduuwh	cmwg5x0a2001omcfmxw9hgtfj	2026-12-05	2026-12-08	Sudah dipesan	2026-12-11 07:36:49.418
cmxioakwe000r07lb4o492fks	cmwg5x0a2001omcfmxw9hgtfj	2026-12-12	2026-12-13	Sudah dipesan	2026-12-11 07:37:02.798
cmxioappw000s07lb5kdeexzz	cmwg5x0a2001omcfmxw9hgtfj	2026-12-26	2026-12-27	Sudah dipesan	2026-12-11 07:37:09.044
cmxiob1tv000t07lbagk2a8hz	cmwg5x0a2001omcfmxw9hgtfj	2026-12-25	2026-12-26	Sudah dipesan	2026-12-11 07:37:24.739
cmxioc653000u07lbhhm2ns8w	cmwg5x0a2001omcfmxw9hgtfj	2026-12-01	2026-12-02	Sudah dipesan	2026-12-11 07:38:16.983
cmxioc95c000v07lbtrkfgst4	cmwg5x0a2001omcfmxw9hgtfj	2026-12-22	2026-12-23	Sudah dipesan	2026-12-11 07:38:20.88
cmxioe5qb000y07lbbfjbigrt	cmwg4oefv000gmcfmwlserf1y	2026-12-07	2026-12-09	Sudah dipesan	2026-12-11 07:39:49.763
cmxioeuib000z07lb2fdm2h40	cmwg4oefv000gmcfmwlserf1y	2026-12-10	2026-12-15	Sudah dipesan	2026-12-11 07:40:21.875
cmxioj1tl001907lbkbatn67e	cmwg479k70004mcfm0reqvkjy	2026-12-10	2026-12-11	Sudah dipesan	2026-12-11 07:43:37.977
cmxiojbd9001b07lb2m3zioly	cmwg479k70004mcfm0reqvkjy	2026-12-25	2026-12-27	Sudah dipesan	2026-12-11 07:43:50.349
cmxiojf30001c07lbpnzk1k9c	cmwg479k70004mcfm0reqvkjy	2026-12-12	2026-12-13	Sudah dipesan	2026-12-11 07:43:55.164
cmxiokv75001f07lbdeto9rdr	cmwg5t4cj001kmcfm81hdljar	2026-12-11	2026-12-14	Sudah dipesan	2026-12-11 07:45:02.705
cmxiol7mu001g07lbyaoy6cab	cmwg5t4cj001kmcfm81hdljar	2026-12-15	2026-12-16	Sudah dipesan	2026-12-11 07:45:18.822
cmxiolacb001h07lb4qdv8b2f	cmwg5t4cj001kmcfm81hdljar	2026-12-17	2026-12-18	Sudah dipesan	2026-12-11 07:45:22.331
cmxiom16y001i07lb26gu0cgd	cmwg5t4cj001kmcfm81hdljar	2026-12-24	2026-12-25	Sudah dipesan	2026-12-11 07:45:57.13
cmxionlmd001j07lbk2u5n8pb	cmwg5t4cj001kmcfm81hdljar	2026-12-19	2026-12-20	Sudah dipesan	2026-12-11 07:47:10.261
cmxipbknf000008l2ygmeltqp	cmwg5abzu0010mcfmgmvhhn0i	2027-01-09	2027-01-10	Sudah dipesan	2026-12-11 08:05:48.747
cmxipc4ec000108l217g7344x	cmwg4t66i000kmcfm996tocff	2027-01-02	2027-01-03	Sudah dipesan	2026-12-11 08:06:14.34
cmxipcg23000208l2nngqf3zr	cmwg4t66i000kmcfm996tocff	2027-01-09	2027-01-11	Sudah dipesan	2026-12-11 08:06:29.451
cmxipcvr5000408l2plz9vrb2	cmwg4t66i000kmcfm996tocff	2027-01-30	2027-01-31	Sudah dipesan	2026-12-11 08:06:49.793
cmxiodtip000x07lb12ujdzdq	cmwg4oefv000gmcfmwlserf1y	2026-12-02	2026-12-06	Sudah dipesan	2026-12-11 07:39:33.937
cmxiofakd001007lbmxi5zmxz	cmwg4oefv000gmcfmwlserf1y	2026-12-17	2026-12-20	Sudah dipesan	2026-12-11 07:40:42.685
cmxiofk4q001107lboig4bzzj	cmwg4oefv000gmcfmwlserf1y	2026-12-25	2026-12-27	Sudah dipesan	2026-12-11 07:40:55.082
cmxiog1h3001207lbenr9u7wk	cmwg5icnf0018mcfmbcaoujbq	2026-12-01	2026-12-03	Sudah dipesan	2026-12-11 07:41:17.559
cmxiogdn8001307lb662unn6h	cmwg5icnf0018mcfmbcaoujbq	2026-12-05	2026-12-17	Sudah dipesan	2026-12-11 07:41:33.332
cmxiogwfm001407lbggp78eq0	cmwg5icnf0018mcfmbcaoujbq	2026-12-18	2026-12-22	Sudah dipesan	2026-12-11 07:41:57.682
cmxioh703001507lbpnhorbzm	cmwg5icnf0018mcfmbcaoujbq	2026-12-25	2026-12-27	Sudah dipesan	2026-12-11 07:42:11.379
cmxioi4jz001607lb0huwj9q7	cmwg479k70004mcfm0reqvkjy	2026-12-04	2026-12-06	Sudah dipesan	2026-12-11 07:42:54.863
cmxioicbu001707lbw2wwa42y	cmwg479k70004mcfm0reqvkjy	2026-12-02	2026-12-03	Sudah dipesan	2026-12-11 07:43:04.938
cmxioinqm001807lbw781um8x	cmwg479k70004mcfm0reqvkjy	2026-12-06	2026-12-07	Sudah dipesan	2026-12-11 07:43:19.726
cmxioj7yj001a07lbtnpitydg	cmwg479k70004mcfm0reqvkjy	2026-12-18	2026-12-20	Sudah dipesan	2026-12-11 07:43:45.931
cmxiojtp3001d07lb5l51d072	cmwg479k70004mcfm0reqvkjy	2026-12-14	2026-12-16	Sudah dipesan	2026-12-11 07:44:14.103
cmxiokhku001e07lbg35zft99	cmwg5t4cj001kmcfm81hdljar	2026-12-05	2026-12-07	Sudah dipesan	2026-12-11 07:44:45.054
cmxipckih000308l283b8jowg	cmwg4t66i000kmcfm996tocff	2027-01-16	2027-01-17	Sudah dipesan	2026-12-11 08:06:35.225
cmxipdk8q000508l2f8wt76bk	cmwg4t66i000kmcfm996tocff	2027-01-17	2027-01-18	Sudah dipesan	2026-12-11 08:07:21.53
cmxipdzyj000608l24fcsjxc0	cmwg4t66i000kmcfm996tocff	2027-01-13	2027-01-14	Sudah dipesan	2026-12-11 08:07:41.899
cmxipe7u8000708l2uo4hv4x7	cmwg4t66i000kmcfm996tocff	2027-01-19	2027-01-20	Sudah dipesan	2026-12-11 08:07:52.112
cmxipeyu6000808l2hnq9h25d	cmwg56bki000wmcfmi6cmbt0i	2027-01-01	2027-01-02	Sudah dipesan	2026-12-11 08:08:27.102
cmxipf2ob000908l2hixc7ywx	cmwg56bki000wmcfmi6cmbt0i	2027-01-10	2027-01-11	Sudah dipesan	2026-12-11 08:08:32.075
cmxipf5pf000a08l2hpb2294v	cmwg56bki000wmcfmi6cmbt0i	2027-01-30	2027-01-31	Sudah dipesan	2026-12-11 08:08:36.003
cmxipfhcn000b08l2scnzlegt	cmwg4y9mp000omcfm9t7qorxr	2027-01-01	2027-01-02	Sudah dipesan	2026-12-11 08:08:51.095
cmxipfzyg000c08l2i19q0isf	cmwg518m7000smcfmpmbtk8rc	2027-01-09	2027-01-10	Sudah dipesan	2026-12-11 08:09:15.208
cmxipg6mw000d08l29kogp0hf	cmwg518m7000smcfmpmbtk8rc	2027-01-23	2027-01-24	Sudah dipesan	2026-12-11 08:09:23.864
cmxipguxx000e08l2g198hqlt	cmwg5ll85001cmcfm582v70zp	2027-01-04	2027-01-05	Sudah dipesan	2026-12-11 08:09:55.365
cmxiph11w000f08l2hz8m72xp	cmwg5ll85001cmcfm582v70zp	2027-01-08	2027-01-10	Sudah dipesan	2026-12-11 08:10:03.284
cmxiph4s0000g08l2bl3kpa8e	cmwg5ll85001cmcfm582v70zp	2027-01-23	2027-01-24	Sudah dipesan	2026-12-11 08:10:08.113
cmxiphs4t000008lae1tjmfks	cmwg5x0a2001omcfmxw9hgtfj	2027-01-09	2027-01-10	Sudah dipesan	2026-12-11 08:10:38.381
cmxipj11p000108lal9oxzdad	cmwg4oefv000gmcfmwlserf1y	2027-01-02	2027-01-03	Sudah dipesan	2026-12-11 08:11:36.589
cmxipj5ml000208lah3z7fj3x	cmwg4oefv000gmcfmwlserf1y	2027-01-08	2027-01-10	Sudah dipesan	2026-12-11 08:11:42.525
cmxipjofk000008labjzjj3m8	cmwg5icnf0018mcfmbcaoujbq	2027-01-01	2027-01-02	Sudah dipesan	2026-12-11 08:12:06.896
cmxipjt8x000308lau7q8w4w3	cmwg5icnf0018mcfmbcaoujbq	2027-01-04	2027-01-05	Sudah dipesan	2026-12-11 08:12:13.137
cmxipkbqc000408lanjz1kw16	cmwg5icnf0018mcfmbcaoujbq	2027-01-09	2027-01-10	Sudah dipesan	2026-12-11 08:12:37.092
cmxipkf6c000508lajy3cefr9	cmwg5icnf0018mcfmbcaoujbq	2027-01-16	2027-01-17	Sudah dipesan	2026-12-11 08:12:41.556
cmxipkiti000608law40e1imd	cmwg5icnf0018mcfmbcaoujbq	2027-01-23	2027-01-24	Sudah dipesan	2026-12-11 08:12:46.278
cmxipl0y8000708laal7vv7sr	cmwg5icnf0018mcfmbcaoujbq	2027-01-17	2027-01-18	Sudah dipesan	2026-12-11 08:13:09.776
cmxiplksy000808lakkphsccc	cmwg479k70004mcfm0reqvkjy	2027-01-01	2027-01-02	Sudah dipesan	2026-12-11 08:13:35.506
cmxiplpsf000908layyp5fiyy	cmwg479k70004mcfm0reqvkjy	2027-01-09	2027-01-10	Sudah dipesan	2026-12-11 08:13:41.967
cmxipm49f000a08la96f540j9	cmwg5t4cj001kmcfm81hdljar	2027-01-09	2027-01-10	Sudah dipesan	2026-12-11 08:14:00.723
\.


--
-- Data for Name: VillaPrice; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."VillaPrice" (id, "villaId", "dayType", price) FROM stdin;
cmwg56blw000ymcfmigw8fd69	cmwg56bki000wmcfmi6cmbt0i	FRIDAY	2500000
cmwg56blw000zmcfmdu4wne9m	cmwg56bki000wmcfmi6cmbt0i	SATURDAY	3500000
cmwg5ll9d001dmcfmdvn2hpo4	cmwg5ll85001cmcfm582v70zp	WEEKDAY	1300000
cmwg5ll9d001emcfmz85ufsdc	cmwg5ll85001cmcfm582v70zp	FRIDAY	2300000
cmwg5ll9d001fmcfm23c4m351	cmwg5ll85001cmcfm582v70zp	SATURDAY	3000000
cmwg4y9nx000pmcfms8u481wd	cmwg4y9mp000omcfm9t7qorxr	WEEKDAY	1300000
cmwg4y9nx000qmcfmrbeo78uc	cmwg4y9mp000omcfm9t7qorxr	FRIDAY	1800000
cmwg4y9nx000rmcfm6e2ilqtn	cmwg4y9mp000omcfm9t7qorxr	SATURDAY	3000000
cmwg5x0bi001pmcfmpze9ao6n	cmwg5x0a2001omcfmxw9hgtfj	WEEKDAY	950000
cmwg5x0bi001qmcfm675ote3r	cmwg5x0a2001omcfmxw9hgtfj	FRIDAY	1800000
cmwg5x0bi001rmcfmuw8x823t	cmwg5x0a2001omcfmxw9hgtfj	SATURDAY	2800000
cmwg5t4fe001lmcfmfpt50w62	cmwg5t4cj001kmcfm81hdljar	WEEKDAY	950000
cmwg5t4fe001mmcfmnuhcdn8y	cmwg5t4cj001kmcfm81hdljar	FRIDAY	1800000
cmwg5t4fe001nmcfmwbeho2el	cmwg5t4cj001kmcfm81hdljar	SATURDAY	2800000
cmwg4oeh3000hmcfm3lnsyax1	cmwg4oefv000gmcfmwlserf1y	WEEKDAY	1600000
cmwg4oeh4000imcfmawzlv7fl	cmwg4oefv000gmcfmwlserf1y	FRIDAY	2300000
cmwg4oeh4000jmcfm2pk47n5u	cmwg4oefv000gmcfmwlserf1y	SATURDAY	3300000
cmwg518nq000tmcfme3xl9rd5	cmwg518m7000smcfmpmbtk8rc	WEEKDAY	1500000
cmwg518nq000umcfmq7qtsef3	cmwg518m7000smcfmpmbtk8rc	FRIDAY	2300000
cmwg518nr000vmcfmtr7yq6o3	cmwg518m7000smcfmpmbtk8rc	SATURDAY	3500000
cmwg479lf0005mcfma8q5yvnp	cmwg479k70004mcfm0reqvkjy	WEEKDAY	1600000
cmwg479lf0006mcfmwnv87cup	cmwg479k70004mcfm0reqvkjy	FRIDAY	2300000
cmwg479lf0007mcfm6nhm0eto	cmwg479k70004mcfm0reqvkjy	SATURDAY	3300000
cmwg5icou0019mcfmneqh527i	cmwg5icnf0018mcfmbcaoujbq	WEEKDAY	1500000
cmwg5icou001amcfmqqr4z07z	cmwg5icnf0018mcfmbcaoujbq	FRIDAY	2300000
cmwg5icou001bmcfm46zzdss4	cmwg5icnf0018mcfmbcaoujbq	SATURDAY	3300000
cmwg5ac130011mcfmu4oya35o	cmwg5abzu0010mcfmgmvhhn0i	WEEKDAY	950000
cmwg5ac130012mcfmjsam40c4	cmwg5abzu0010mcfmgmvhhn0i	FRIDAY	1800000
cmwg5ac130013mcfma6j41e0b	cmwg5abzu0010mcfmgmvhhn0i	SATURDAY	2800000
cmwg4t67u000lmcfmzgarqvlg	cmwg4t66i000kmcfm996tocff	WEEKDAY	1300000
cmwg4t67u000mmcfme8px9tql	cmwg4t66i000kmcfm996tocff	FRIDAY	2300000
cmwg4t67u000nmcfm7p1em541	cmwg4t66i000kmcfm996tocff	SATURDAY	3300000
cmwg56blw000xmcfm2feg3iaa	cmwg56bki000wmcfmi6cmbt0i	WEEKDAY	1600000
\.


--
-- Data for Name: VillaRatting; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."VillaRatting" (id) FROM stdin;
\.


--
-- Data for Name: VillaRiview; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."VillaRiview" (id) FROM stdin;
\.


--
-- Data for Name: VillaSpesialPrice; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."VillaSpesialPrice" (id) FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
01e98e1e-9b34-44cd-b80d-04982ecd6f49	94ba62d64823b14d2177438ad2c4ebb9dba2c59b44595e314918956f6d59083c	2026-11-03 09:55:24.19134+00	20261103095520_admincreate	\N	\N	2026-11-03 09:55:22.040472+00	1
3c687a0b-286c-458a-984d-c31ad74b4b1a	8d4b7bb715b96c5e7252937fde761b32a3a504287c441e8130856bbf0fe244a0	2026-11-06 04:16:01.515396+00	20261106041556_add_reservation_and_villa_schema	\N	\N	2026-11-06 04:15:57.899511+00	1
28a495b2-7974-4d57-828b-1d16f90da24f	b7a99df791ed0b1cee9a4c3e9cc2e5d5694ce090ee6e088ee83e5d781c2ad412	2026-11-06 08:34:42.233287+00	20261106083437_add_villa_blocked_dates_schema	\N	\N	2026-11-06 08:34:39.266574+00	1
eb4d5ccf-23a0-48c6-a835-242eaa408c95	6b6628d815adbcd54e92a43c364b3bd1b658fe14b55509f4de65a375a4d57f44	2026-11-07 04:10:30.767491+00	20261107041027_add_cordinate_villa	\N	\N	2026-11-07 04:10:29.231442+00	1
3f63575a-e240-47c3-9a19-d082a62ea398	6594f7a3883fc10ad77fdc019c7abf9091e52eb1061b6a3a146698e9f0d6aef9	2026-11-10 08:48:08.319089+00	20261110084803_add_villa_pricing	\N	\N	2026-11-10 08:48:05.43114+00	1
d6a2b8e5-c059-4a59-af39-fe72cd287dc7	122d743a0403e77ad7e0ed9447f5b8826f2fbdbc55612d936eff004dd13c2eec	2026-11-10 08:56:05.181201+00	20261110085250_add_villa_price_day_type	\N	\N	2026-11-10 08:56:03.95288+00	1
05ef3a12-6fea-49b9-9ba2-bea1158cdb37	66c59e4e220f154892e717a4d0f88fc501cbe760deb10f72b063dce4eb507fec	2026-11-14 05:41:31.950187+00	20261114054130_add_optional_type_villa	\N	\N	2026-11-14 05:41:31.656744+00	1
e0437301-cb36-4005-8c06-b23691e95958	e697e7abdad1ef43defb926ad6074a98e4d8e2c9c0348b834c5c3eb377791e56	2026-11-21 04:59:47.692858+00	20261116074300_add_ewallet_payment_method	\N	\N	2026-11-21 04:59:47.482274+00	1
8f81c655-10f2-49d3-b9c2-c4e34ef42f6b	4b38818f49d3210350c3771cf5e8dcb3f24173e78f1d1dea395e260daa4f6324	2026-12-12 00:23:28.348011+00	20261212002327_add_villarate	\N	\N	2026-12-12 00:23:28.084479+00	1
b66c7522-ac58-469e-b563-f5de8540d125	6b36309d97bd69ed834f4d2b0a163cf9269e8f552abeb3a7757f3e8155f57eb7	2026-12-12 00:27:31.857318+00	20261212002730_add_villa_speasial_price	\N	\N	2026-12-12 00:27:31.345843+00	1
\.


--
-- Name: Admin Admin_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Admin"
    ADD CONSTRAINT "Admin_pkey" PRIMARY KEY (id);


--
-- Name: Reservation Reservation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Reservation"
    ADD CONSTRAINT "Reservation_pkey" PRIMARY KEY (id);


--
-- Name: VillaBlockedDates VillaBlockedDates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VillaBlockedDates"
    ADD CONSTRAINT "VillaBlockedDates_pkey" PRIMARY KEY (id);


--
-- Name: VillaPrice VillaPrice_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VillaPrice"
    ADD CONSTRAINT "VillaPrice_pkey" PRIMARY KEY (id);


--
-- Name: VillaRatting VillaRatting_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VillaRatting"
    ADD CONSTRAINT "VillaRatting_pkey" PRIMARY KEY (id);


--
-- Name: VillaRiview VillaRiview_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VillaRiview"
    ADD CONSTRAINT "VillaRiview_pkey" PRIMARY KEY (id);


--
-- Name: VillaSpesialPrice VillaSpesialPrice_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VillaSpesialPrice"
    ADD CONSTRAINT "VillaSpesialPrice_pkey" PRIMARY KEY (id);


--
-- Name: Villa Villa_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Villa"
    ADD CONSTRAINT "Villa_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: Admin_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "Admin_email_key" ON public."Admin" USING btree (email);


--
-- Name: Reservation_status_expiredAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "Reservation_status_expiredAt_idx" ON public."Reservation" USING btree (status, "expiredAt");


--
-- Name: Reservation_villaId_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "Reservation_villaId_status_idx" ON public."Reservation" USING btree ("villaId", status);


--
-- Name: VillaBlockedDates_villaId_startDate_endDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "VillaBlockedDates_villaId_startDate_endDate_idx" ON public."VillaBlockedDates" USING btree ("villaId", "startDate", "endDate");


--
-- Name: VillaPrice_villaId_dayType_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "VillaPrice_villaId_dayType_key" ON public."VillaPrice" USING btree ("villaId", "dayType");


--
-- Name: VillaPrice_villaId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "VillaPrice_villaId_idx" ON public."VillaPrice" USING btree ("villaId");


--
-- Name: Reservation Reservation_villaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Reservation"
    ADD CONSTRAINT "Reservation_villaId_fkey" FOREIGN KEY ("villaId") REFERENCES public."Villa"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: VillaBlockedDates VillaBlockedDates_villaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VillaBlockedDates"
    ADD CONSTRAINT "VillaBlockedDates_villaId_fkey" FOREIGN KEY ("villaId") REFERENCES public."Villa"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: VillaPrice VillaPrice_villaId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VillaPrice"
    ADD CONSTRAINT "VillaPrice_villaId_fkey" FOREIGN KEY ("villaId") REFERENCES public."Villa"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict QqtogNH74zfYanFcZq8s0n7MFqCKAmQGg27TnsEJpknG3XcT2jwd9rW0lsOZg9h

