<script setup lang="ts">
import { reactive, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { getApiErrorMessage, loginAdmin } from "../../service/AdminService/Admin.login"

const router = useRouter()
const route = useRoute()
const isSubmitting = ref(false)
const errorMessage = ref("")

const form = reactive({
    name: "",
    email: "",
    password: ""
})

const submitLogin = async () => {
    errorMessage.value = ""
    isSubmitting.value = true

    try {
        await loginAdmin({ ...form })
        const requestedRedirect = typeof route.query.redirect === "string" ? route.query.redirect : ""
        const redirect = requestedRedirect.startsWith("/admin/") ? requestedRedirect : "/admin/dashboard"
        await router.replace(redirect)
    } catch (error) {
        errorMessage.value = await getApiErrorMessage(error)
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <main class="min-h-screen bg-slate-950 px-4 py-12 sm:px-6 lg:grid lg:place-items-center">
        <section class="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl sm:p-10">
            <div class="flex gap-3 items-center">
                <img src="../../assets//images//logo.png" alt="icon" width="30">
                <p class="text-sm font-semibold uppercase tracking-[0.25em] text-[#953029]">VillaGoods</p>
            </div>
            <h1 class="mt-3 text-3xl font-bold tracking-tight text-slate-900">Admin Login</h1>
            <p class="mt-2 text-sm leading-6 text-slate-600">Masuk untuk mengakses dashboard administrasi.</p>

            <form class="mt-8 space-y-5" @submit.prevent="submitLogin">
                <label class="block">
                    <span class="mb-2 block text-sm font-medium text-slate-700">Nama</span>
                    <input
                        v-model.trim="form.name"
                        type="text"
                        name="name"
                        autocomplete="name"
                        required
                        :disabled="isSubmitting"
                        class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition"
                        placeholder="JhonDoe"
                    >
                </label>

                <label class="block">
                    <span class="mb-2 block text-sm font-medium text-slate-700">Email</span>
                    <input
                        v-model.trim="form.email"
                        type="email"
                        name="email"
                        autocomplete="email"
                        required
                        :disabled="isSubmitting"
                        class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none"
                        placeholder="example@mail.com"
                    >
                </label>

                <label class="block">
                    <span class="mb-2 block text-sm font-medium text-slate-700">Password</span>
                    <input
                        v-model="form.password"
                        type="password"
                        name="password"
                        autocomplete="current-password"
                        required
                        :disabled="isSubmitting"
                        class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition"
                    >
                </label>

                <p class="rounded-lg px-3 py-2 text-sm opacity-0 text-red-700" role="alert" :class="errorMessage ? 'opacity-100' : 'opacity-0'">
                    {{ errorMessage }}
                </p>

                <button
                    type="submit"
                    :disabled="isSubmitting"
                    class="flex w-full items-center cursor-pointer justify-center rounded-lg bg-[#953029] px-4 py-3 font-semibold text-white transition hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-[#953029] focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-red-400"
                >
                    {{ isSubmitting ? "Memproses..." : "Masuk ke Dashboard" }}
                </button>
            </form>
        </section>
    </main>
</template>
