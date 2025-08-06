import NavigationOperator from "@/components/common/navigationOperator";
import DevicePage from "@/components/device/page";

export default function page() {
  return (
    <div className="w-full h-full bg-gray-50 flex flex-col ">
      <NavigationOperator />
      <DevicePage />
    </div>
  );
}
