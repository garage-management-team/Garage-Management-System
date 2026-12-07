
import { Input } from "antd";
import { Search } from "lucide-react";

function SearchBar({
  placeholder = "Search...",
  value,
  onChange,
  onSearch,
}) {
  return (
    <div className="w-full min-w-0">
      <Input
        placeholder={placeholder}
        prefix={<Search size={18} className="text-gray-400" />}
        value={value}
        onChange={onChange}
        onPressEnter={() => onSearch?.(value)}
        allowClear
        size="large"
        className="!rounded-lg w-full"
      />
    </div>
  );
}

export default SearchBar;
