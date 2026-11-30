import { Clock, DollarSign, Shield, AlertTriangle, Bus, Car, Footprints, Train } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

interface JourneyCardProps {
  modes: ("walking" | "bus" | "metro" | "cab")[];
  totalTime: string;
  totalCost: string;
  safetyScore: number;
  congestion: "low" | "medium" | "high";
  incidents: number;
  index: number;
}

const modeIcons = {
  walking: Footprints,
  bus: Bus,
  metro: Train,
  cab: Car,
};

const modeColors = {
  walking: "text-safety-green",
  bus: "text-info-blue",
  metro: "text-primary",
  cab: "text-warning-orange",
};

const getSafetyColor = (score: number) => {
  if (score > 250) return "bg-safety-green text-primary-foreground";
  if (score > 150) return "bg-warning-orange text-primary-foreground";
  return "bg-sos-red text-primary-foreground";
};

const getSafetyLabel = (score: number) => {
  if (score > 250) return "Safe";
  if (score > 150) return "Moderate";
  return "Risky";
};

const JourneyCard = ({ modes, totalTime, totalCost, safetyScore, congestion, incidents, index }: JourneyCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="p-4 rounded-xl bg-card border shadow-card hover:shadow-card-hover transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-1.5">
          {modes.map((mode, i) => {
            const Icon = modeIcons[mode];
            return (
              <span key={i} className="flex items-center gap-0.5">
                {i > 0 && <span className="text-muted-foreground text-small">→</span>}
                <Icon className={`w-4 h-4 ${modeColors[mode]}`} />
              </span>
            );
          })}
        </div>
        <Badge className={`${getSafetyColor(safetyScore)} text-small font-semibold px-2 py-0.5 border-0`}>
          {safetyScore}/400 · {getSafetyLabel(safetyScore)}
        </Badge>
      </div>

      <div className="flex items-center gap-4 text-body">
        <div className="flex items-center gap-1.5 text-foreground">
          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="font-medium">{totalTime}</span>
        </div>
        <div className="flex items-center gap-1.5 text-foreground">
          <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="font-medium">{totalCost}</span>
        </div>
        {incidents > 0 && (
          <div className="flex items-center gap-1.5 text-sos-red">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="text-small font-medium">{incidents} alert{incidents > 1 ? "s" : ""}</span>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <span className="text-small text-muted-foreground">Congestion:</span>
        <div className="flex gap-1">
          {[1, 2, 3].map((level) => (
            <div
              key={level}
              className={`w-5 h-1.5 rounded-full ${
                level <= (congestion === "high" ? 3 : congestion === "medium" ? 2 : 1)
                  ? congestion === "high" ? "bg-sos-red" : congestion === "medium" ? "bg-warning-orange" : "bg-safety-green"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default JourneyCard;
