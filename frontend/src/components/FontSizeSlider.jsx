function FontSizeSlider({ value, onChange }) {
  return (
    <input 
      type="range" 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
    />
  )
}

export default FontSizeSlider
