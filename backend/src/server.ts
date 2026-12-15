import dotenv from "dotenv"
import cookieParser from "cookie-parser"
import express from "express"
import type{Request, Response} from "express"
import { configCors } from "../config/cors.config.js"
import AdminRouter from "./AdminLogin/Controller/admin-login.controller.js"
import VillaRouter from "./Villa/Controller/villa.controller.js"
import VillaBlockedDatesRouter from "./VillaBlockedDates/Controller/villa.controller.js"
import SpecialPriceRouter from "./spesialPrice/Controller/spesial-price.controller.js"
import RattingVillaRouter from "./rattingVilla/Controller/ratting-villa.controller.js"
import { MaintenanceDeveloperRouter, MaintenancePublicRouter } from "./maintenance/Controller/maintenance.controller.js"
import { ReservationAdminRouter, ReservationPublicRouter } from "./Reservation/Controller/reservation.controller.js"
import { cancelExpiredPendingReservations } from "./Reservation/Repository/reservation.repository.js"

const cancelExpiredReservations = async () => {
    try {
        await cancelExpiredPendingReservations()
    } catch (error) {
        console.error("Gagal membatalkan reservasi yang kedaluwarsa:", error)
    }
}

const app = express()
dotenv.config()
app.use(configCors)
app.use(express.json())
app.use(cookieParser())

const port:number = 3032

app.use("/v1", AdminRouter)
app.use("/v1/admin", VillaRouter)
app.use("/v1", ReservationPublicRouter)
app.use("/v1", VillaBlockedDatesRouter)
app.use("/v1", SpecialPriceRouter)
app.use("/v1", RattingVillaRouter)
app.use("/v1", MaintenancePublicRouter)
app.use("/v1/developer", MaintenanceDeveloperRouter)
app.use("/v1/admin", ReservationAdminRouter)
app.get("/ping", (_req: Request, res:Response) => res.json("PONG"))

app.listen(port, () => {
    void cancelExpiredReservations()
    setInterval(() => void cancelExpiredReservations(), 60_000)
    console.log(`app listen on port ${port}` )
})