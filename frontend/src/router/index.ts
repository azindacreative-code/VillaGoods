import { createRouter, createWebHistory } from "vue-router"

import ErrorPage from "../views/ErrorPage.vue"
import HomePage from "../views/Homepage/HomePage.vue"
import AboutUs from "../views/AboutUs/AboutUs.vue"
import ContacUs from "../views/ContacUs/ContacUs.vue"
import VillaPageList from "../views/VillaPageList/VillaPageList.vue"
import DetailVilla from "../views/DetailVilla/DetailVilla.vue"
import ConfirmVilla from "../views/ConfirmVilla/ConfirmVilla.vue"
import AdminLogin from "../views/AdminPanel/AdminLogin.vue"
import AdminDashboard from "../views/AdminPanel/AdminDashboard.vue"
import { isAdminSessionValid } from "../service/AdminService/Admin.login"

const routes = [
    {
        path: "/",
        component: HomePage
    },
    {
        path: "/villa",
        component: VillaPageList
    },
    {
        path: "/villa/confirm/:checkIn/:checkOut",
        name: "confirm-villa",
        component: ConfirmVilla
    },
    {
        path: "/villa/:id",
        name: "detail-villa",
        component: DetailVilla
    },
    {
        path: "/bantuan",
        component: HomePage,
        meta: { scrollTo: "#steps" }
    },
    {
        path: "/about",
        component: AboutUs
    },
    {
        path: "/contac",
        component: ContacUs
    },
    {
        path: "/contact",
        redirect: "/contac"
    },
    {
        path: "/admin/login",
        name: "admin-login",
        component: AdminLogin
    },
    {
        path: "/admin/dashboard",
        name: "admin-dashboard",
        component: AdminDashboard,
        meta: { requiresAdminAuth: true }
    },
    {
        path: "/:pathMatch(.*)*",
        component: ErrorPage,
    },
]

export const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) return savedPosition

        const target = to.hash || (typeof to.meta.scrollTo === "string" ? to.meta.scrollTo : undefined)
        if (target) return { el: target, behavior: "smooth" }

        if (to.path !== from.path) return { top: 0 }
    },
})

router.beforeEach(async (to) => {
    if (!to.meta.requiresAdminAuth) return true

    try {
        await isAdminSessionValid()
        return true
    } catch {
        return {
            name: "admin-login",
            query: { redirect: to.fullPath }
        }
    }
})