import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { AuthCard } from "./AuthCard"

const { verifyOtp, send } = vi.hoisted(() => ({
  verifyOtp: vi.fn(), send: vi.fn(),
}))
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { getUser: async () => ({ data: { user: null } }), verifyOtp, signInWithOtp: send } }),
}))
vi.mock("framer-motion", () => ({ motion: { div: ({ children }: { children: React.ReactNode }) => <div>{children}</div> } }))
vi.mock("@/lib/recaptcha", () => ({ getRecaptchaToken: async () => "test" }))
vi.mock("./GoogleSignInButton", () => ({ GoogleSignInButton: () => null }))
vi.mock("./AppleSignInButton", () => ({ AppleSignInButton: () => null }))
vi.mock("./ProfileCompletion", () => ({ ProfileCompletion: () => null }))
vi.mock("./QRGuideModal", () => ({ QRGuideModal: () => null }))
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, data?: { seconds?: number; count?: number }) =>
    key + (data?.seconds ?? data?.count ?? ""),
}))

let root: Root
let host: HTMLDivElement
const button = (key: string) => host.querySelector<HTMLButtonElement>(`[data-cms-key="auth.${key}"]`)!
const click = async (key: string) => act(async () => { button(key).click() })
async function fill(value: string, index = 0) {
  const input = host.querySelectorAll("input")[index]
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value)
    input.dispatchEvent(new Event("input", { bubbles: true }))
  })
}
async function start(contact = "user@example.com") {
  await click("contact.continue")
  await fill(contact)
  await click("contact.continue")
}
const advance = (seconds: number) => act(async () => { await vi.advanceTimersByTimeAsync(seconds * 1000) })

beforeEach(async () => {
  vi.useFakeTimers()
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ ok: true })))
  send.mockResolvedValue({ error: null })
  verifyOtp.mockResolvedValue({ error: { message: "Token has expired or is invalid" } })
  host = document.createElement("div")
  document.body.append(host)
  root = createRoot(host)
  await act(async () => { root.render(<AuthCard returnUrl="/" onAuthComplete={vi.fn()} />) })
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it("accepts keyboard autofill at a later digit, retries ten times and returns during lockout", async () => {
  await start()
  await fill("2")
  await fill("123456", 1)
  expect(verifyOtp).toHaveBeenCalledTimes(1)
  expect(verifyOtp).toHaveBeenCalledWith({ email: "user@example.com", token: "123456", type: "email" })
  expect(host.textContent).toContain("err_otp_wrong9")
  for (let i = 1; i < 10; i++) await fill("123456")
  expect(host.textContent).toContain("err_otp_pause")
  await click("back")
  expect(host.querySelector("input")?.value).toBe("user@example.com")
  expect(button("contact.continue").disabled).toBe(true)
  await fill("other@example.com")
  expect(button("contact.continue").disabled).toBe(false)
  await fill("user@example.com")
  await advance(180)
  await click("contact.continue")
  await fill("123456")
  expect(host.textContent).toContain("err_otp_wrong9")
})

it("pauses sends after ten deliveries while keeping the newest code usable", async () => {
  await start()
  for (let i = 1; i < 10; i++) {
    await advance(30)
    await click("otp.resend")
  }
  expect(fetch).toHaveBeenCalledTimes(10)
  await advance(179)
  expect(button("otp.resend").disabled).toBe(true)
  await fill("123456")
  expect(verifyOtp).toHaveBeenCalledOnce()
  await advance(1)
  expect(button("otp.resend").disabled).toBe(false)
})

it("submits a consented SMS once even if it arrives before send completes", async () => {
  vi.stubGlobal("OTPCredential", class {})
  vi.stubGlobal("navigator", { credentials: { get: async () => ({ code: "012345" }) } })
  await start("91234567")
  expect(verifyOtp).toHaveBeenCalledOnce()
  expect(verifyOtp).toHaveBeenCalledWith({ phone: "+85291234567", token: "012345", type: "sms" })
})

it("keeps expiry separate from wrong codes and allows returning", async () => {
  verifyOtp.mockResolvedValueOnce({ error: { message: "Token expired" } })
  await start()
  await fill("123456")
  expect(host.textContent).toContain("err_otp_expired")
  await click("back")
  expect(button("contact.continue")).toBeTruthy()
})

it.each(["back", "typing"])("discards late SMS after %s", async action => {
  let deliver!: (sms: { code: string }) => void
  const pending = new Promise<{ code: string }>(resolve => { deliver = resolve })
  vi.stubGlobal("OTPCredential", class {})
  vi.stubGlobal("navigator", { credentials: { get: () => pending } })
  await start("91234567")
  if (action === "back") await click("back")
  else await fill("1")
  await act(async () => { deliver({ code: "234567" }) })
  expect(verifyOtp).not.toHaveBeenCalled()
})
