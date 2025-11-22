import { ChevronLeft, Phone, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PHONE_NUMBER = "9849284739";
const DEFAULT_MESSAGE = encodeURIComponent(
  "Hi, I need support with something in the xCHnG. Can you please help?"
);
const WHATSAPP_URL = `https://wa.me/${PHONE_NUMBER}?text=${DEFAULT_MESSAGE}`;

export default function Contact() {
  const navigate = useNavigate();

  const goBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/app/profile");
    }
  };

  return (
    <div className="py-6 px-4">
      <div className="flex items-center gap-2">
        <div
          className="h-10 w-10 flex items-center justify-center cursor-pointer"
          onClick={goBack}
        >
          <ChevronLeft size={28} />
        </div>
        <h2 className="text-2xl font-bold">Contact Us</h2>
      </div>

      <div className="p-5 space-y-4">
        <p className="text-gray-700 leading-relaxed ">
          We’re here to help you with app related support. Reach out to us using
          any option below or you can contact admin at <b>+91 9849284739</b> for
          any questions and concerns.
        </p>

        <a
          href={`tel:${PHONE_NUMBER}`}
          className="flex items-center justify-center gap-2 py-3 rounded-lg bg-blue-600 text-white font-medium shadow hover:bg-blue-700 transition"
        >
          <Phone size={20} />
          Call Support
        </a>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          className="flex items-center justify-center gap-2 py-3 rounded-lg bg-green-600 text-white font-medium shadow hover:bg-green-700 transition"
        >
          <MessageCircle size={20} />
          WhatsApp Chat
        </a>
      </div>

      <p className="text-center text-xs text-gray-500">
        Response time may vary. Thanks for your patience!
      </p>

      <footer className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-gray-400 text-xs">
        xCHnG - Domument Exchange
      </footer>
    </div>
  );
}
