import { WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/utils";

export function WhatsAppFab({ number }: { number: string }) {
  return (
    <a
      href={whatsappLink(number, "Namaste Gauveda! I would like to know more about your products.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
