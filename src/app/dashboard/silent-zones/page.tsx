import { AllFloorsSilentZoneStatus } from "@/components/dashboard/AllFloorsSilentZoneStatus";

export default function SilentZonesPage() {

  return (
    <div className="flex flex-col gap-8">
       <div>
            <h1 className="text-3xl font-bold tracking-tight">Silent Zones</h1>
            <p className="text-muted-foreground">
                Building-wide overview of floor noise levels based on scheduled events.
            </p>
        </div>
        <AllFloorsSilentZoneStatus />
    </div>
  )
}
