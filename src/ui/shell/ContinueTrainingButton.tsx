import { useNavigate } from "react-router-dom";
import { continueTraining } from "../../app/orchestrator";

interface Props {
  label?: string;
  className?: string;
}

export function ContinueTrainingButton({ label = "Continue Training", className = "" }: Props) {
  const navigate = useNavigate();

  async function handleClick() {
    await continueTraining();
    navigate("/practice");
  }

  return (
    <button
      onClick={handleClick}
      className={`
        px-8 py-4 rounded-xl font-bold text-lg
        bg-[#e94560] hover:bg-[#c73652] active:bg-[#a82d44]
        text-white transition-colors duration-150
        shadow-lg shadow-[#e94560]/20
        focus-visible:outline focus-visible:outline-2 focus-visible:outline-white
        ${className}
      `}
      data-testid="continue-training-btn"
    >
      ▶ {label}
    </button>
  );
}
