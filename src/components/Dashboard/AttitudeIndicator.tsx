import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AttitudeIndicatorProps {
  roll: number;
  pitch: number;
}

export function AttitudeIndicator({ roll, pitch }: AttitudeIndicatorProps) {
  // Clamp pitch for visualization (e.g., +/- 30 degrees)
  const clampedPitch = Math.max(-30, Math.min(30, pitch));
  const pitchShift = (clampedPitch / 30) * -30;

  return (
    <Card className="overflow-hidden bg-card/50 backdrop-blur-sm border-muted/50 transition-all hover:border-primary/50 group h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
          Attitude
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center pt-2">
        <div className="relative w-full h-[120px] bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center">
          <div 
            className="absolute w-[150%] h-[2px] bg-primary transition-transform duration-150 ease-out"
            style={{ 
              transform: `translateY(${pitchShift}px) rotate(${roll}deg)`,
              boxShadow: "0 0 10px var(--primary)"
            }}
          />
          
          <div className="absolute w-4 h-4 border-2 border-foreground/50 rounded-full z-10" />
          <div className="absolute w-10 h-[1px] bg-foreground/30 z-0" />
          <div className="absolute h-10 w-[1px] bg-foreground/30 z-0" />
          <div className="absolute top-2 text-[10px] text-muted-foreground/50">30°</div>
          <div className="absolute bottom-2 text-[10px] text-muted-foreground/50">-30°</div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full mt-4">
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Roll</p>
            <p className="text-lg font-bold tracking-tight">{roll.toFixed(1)}°</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Pitch</p>
            <p className="text-lg font-bold tracking-tight">{pitch.toFixed(1)}°</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
