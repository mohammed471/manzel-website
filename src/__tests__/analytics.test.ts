import { describe, it, expect } from "vitest";
import { contactMethod } from "@/lib/analytics";

describe("contactMethod", () => {
  it("WhatsApp chats and phone calls count, shares don't", () => {
    expect(contactMethod("https://wa.me/9647737685000?text=hi")).toBe("whatsapp");
    expect(contactMethod("https://wa.me/9647737685000")).toBe("whatsapp");
    expect(contactMethod("tel:+9647737685000")).toBe("phone");
    expect(contactMethod("https://wa.me/?text=look")).toBeNull();
    expect(contactMethod("/ar/contact")).toBeNull();
    expect(contactMethod("mailto:a@b.c")).toBeNull();
  });
});
