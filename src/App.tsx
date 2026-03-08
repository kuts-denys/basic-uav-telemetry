import { useState, useEffect, useEffectEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MetricCard } from "@/components/Dashboard/MetricCard";
import { AttitudeIndicator } from "@/components/Dashboard/AttitudeIndicator";
import UAVMap from "@/components/Dashboard/Map";
import useQueue from "./hooks/useQueue";

const ws_url = "ws://127.0.0.1:8088/ws/mavlink";

const radToDeg = (rad: number) => (rad * 180) / Math.PI;

function App() {
  const [isConnected, setIsConnected] = useState(false);

  const [UAVPositionDataMessages, pushPositionData, getLatestPositionData] =
    useQueue(20);
  const [UAVVelocityDataMessages, pushVelocityData, getLatestVelocityData] =
    useQueue(20);
  const [, pushAttitudeData, getLatestAttitudeData] = useQueue(20);

  const [UAVSysStatusInfo, setUAVSysStatusInfo] = useState<any>(null);
  const [UAVHeartbeatInfo, setUAVHeartbeatInfo] = useState<any>(null);

  const latestPos = getLatestPositionData() as any;
  const latestVel = getLatestVelocityData() as any;
  const latestAtt = getLatestAttitudeData() as any;

  const lat = (latestPos?.lat || 0) / 1e7;
  const lon = (latestPos?.lon || 0) / 1e7;

  const onMessageReceived = useEffectEvent((message: Record<string, any>) => {
    switch (message.type) {
      case "VFR_HUD":
        pushVelocityData(message);
        break;
      case "GLOBAL_POSITION_INT":
        pushPositionData(message);
        break;
      case "SYS_STATUS":
        setUAVSysStatusInfo(message);
        break;
      case "HEARTBEAT":
        setUAVHeartbeatInfo(message);
        break;
      case "ATTITUDE":
        pushAttitudeData({
          ...message,
          roll: radToDeg(message.roll),
          pitch: radToDeg(message.pitch),
          yaw: radToDeg(message.yaw),
        });
        break;
    }
  });

  useEffect(() => {
    const ws = new WebSocket(ws_url);
    ws.onopen = () => {
      setIsConnected(true);
    };
    ws.onmessage = (event: { data: string }) => {
      const parsedData = JSON.parse(event.data);
      onMessageReceived(parsedData.message);
    };
    ws.onerror = () => setIsConnected(false);
    ws.onclose = () => setIsConnected(false);

    return () => ws.close();
  }, []);

  return (
    <div className="min-h-screen bg-background p-6 font-sans antialiased text-foreground">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl text-primary">
            UAV Telemetry
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-muted-foreground">Flight Monitoring</p>
            {UAVHeartbeatInfo && (
              <Badge
                variant="outline"
                className="bg-primary/5 text-primary text-[10px] uppercase font-bold"
              >
                MODE: {UAVHeartbeatInfo.custom_mode || "N/A"}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant={isConnected ? "default" : "destructive"}
            className="px-3 py-1 animate-pulse"
          >
            {isConnected ? "LIVE CONNECTION" : "DISCONNECTED"}
          </Badge>
        </div>
      </header>

      <Separator className="mb-8 opacity-50" />

      <div className="grid gap-8">
        <div className="w-full min-w-0">
          <UAVMap lat={lat} lon={lon} />
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-card/30 border border-muted/50 backdrop-blur-sm self-center">
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                Lat
              </p>
              <p className="font-mono text-sm">{lat.toFixed(7)}</p>
            </div>
            <div className="p-4 rounded-lg bg-card/30 border border-muted/50 backdrop-blur-sm self-center">
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                Lon
              </p>
              <p className="font-mono text-sm">{lon.toFixed(7)}</p>
            </div>
            <div className="p-4 rounded-lg bg-card/30 border border-muted/50 backdrop-blur-sm self-center">
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                Voltage
              </p>
              <p className="font-mono text-sm">
                {(UAVSysStatusInfo?.voltage_battery / 1000)?.toFixed(1) ||
                  "0.0"}
                V
              </p>
            </div>
            <div className="p-4 rounded-lg bg-card/30 border border-muted/50 backdrop-blur-sm self-center">
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                Battery
              </p>
              <p className="font-mono text-sm">
                {UAVSysStatusInfo?.battery_remaining || "0"}%
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Accordion
            type="multiple"
            defaultValue={["item-1", "item-2"]}
            className="w-full space-y-4 border-none "
          >
            <AccordionItem
              value="item-1"
              className="border rounded-xl bg-card/20 px-4 overflow-hidden"
            >
              <AccordionTrigger className="hover:no-underline py-4">
                <span className="text-sm font-bold uppercase tracking-widest text-primary">
                  Flight Essentials
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="flex gap-2 flex-col lg:flex-row lg:flex-wrap lg:justify-between">
                  <MetricCard
                    title="Ground Speed"
                    value={latestVel?.groundspeed?.toFixed(2) || "0.00"}
                    unit="m/s"
                    data={UAVVelocityDataMessages}
                    dataKey="groundspeed"
                    color="oklch(0.627 0.265 303.9)"
                  />
                  <MetricCard
                    title="Airspeed"
                    value={latestVel?.airspeed?.toFixed(2) || "0.00"}
                    unit="m/s"
                    data={UAVVelocityDataMessages}
                    dataKey="airspeed"
                    color="oklch(0.6 0.118 184.704)"
                  />
                  <MetricCard
                    title="Altitude"
                    value={((latestPos?.relative_alt || 0) / 1000).toFixed(2)}
                    unit="m"
                    data={UAVPositionDataMessages}
                    dataKey="relative_alt"
                    color="oklch(0.696 0.17 162.48)"
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-2"
              className="border rounded-xl bg-card/20 px-4 overflow-hidden"
            >
              <AccordionTrigger className="hover:no-underline py-4">
                <span className="text-sm font-bold uppercase tracking-widest text-primary">
                  Orientation & Control
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="grid gap-4">
                  <AttitudeIndicator
                    roll={latestAtt?.roll || 0}
                    pitch={latestAtt?.pitch || 0}
                  />
                  <div className="flex gap-4 flex-col lg:flex-row lg:flex-wrap lg:justify-between">
                    <MetricCard
                      title="Heading"
                      value={latestVel?.heading || "0"}
                      unit="°"
                      data={UAVVelocityDataMessages}
                      dataKey="heading"
                      color="oklch(0.828 0.189 84.429)"
                    />
                    <MetricCard
                      title="Throttle"
                      value={latestVel?.throttle || "0"}
                      unit="%"
                      data={UAVVelocityDataMessages}
                      dataKey="throttle"
                      color="oklch(0.704 0.191 22.216)"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <footer className="mt-12 pt-8 border-t border-muted/20 text-center text-[10px] text-muted-foreground uppercase font-mono tracking-widest">
        Ardupilot Telemetry Display
      </footer>
    </div>
  );
}

export default App;
