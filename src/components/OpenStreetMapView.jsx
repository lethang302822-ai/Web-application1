import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const INITIAL_VIEW = [10.7769, 106.7009]
const geocodeCache = new Map()
const geocodeRequests = new Map()
let lastGeocodeRequest = 0

function geocodePlace(query) {
  const key = query.trim().toLocaleLowerCase()
  if (geocodeCache.has(key)) return Promise.resolve(geocodeCache.get(key))
  if (geocodeRequests.has(key)) return geocodeRequests.get(key)

  const request = (async () => {
    const delay = Math.max(0, 1000 - (Date.now() - lastGeocodeRequest))
    if (delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay))
    }

    lastGeocodeRequest = Date.now()
    const params = new URLSearchParams({
      format: 'jsonv2',
      q: query.trim(),
      limit: '1',
      countrycodes: 'vn',
    })
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`)
    if (!response.ok) {
      throw new Error(`Không thể tìm địa điểm trên OpenStreetMap (HTTP ${response.status}).`)
    }

    const results = await response.json()
    const result = results[0]
    if (!result) {
      throw new Error('Không tìm thấy địa điểm. Hãy thử nhập tên đường hoặc khu vực gần đó.')
    }

    const latitude = Number(result.lat)
    const longitude = Number(result.lon)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      throw new Error('OpenStreetMap trả về tọa độ không hợp lệ.')
    }

    const place = { latitude, longitude, name: result.display_name }
    geocodeCache.set(key, place)
    return place
  })()

  geocodeRequests.set(key, request)
  request.then(
    () => geocodeRequests.delete(key),
    () => geocodeRequests.delete(key),
  )
  return request
}

function OpenStreetMapView({ defaultAddress, selectedLocation, onLocationChange, onError }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const markerIconRef = useRef(null)
  const onLocationChangeRef = useRef(onLocationChange)
  const onErrorRef = useRef(onError)
  const initialSelectedLocationRef = useRef(selectedLocation)
  const initialLocationRef = useRef(selectedLocation || INITIAL_VIEW)
  const shouldGeocodeDefaultRef = useRef(!selectedLocation)
  const mountedRef = useRef(false)
  const requestIdRef = useRef(0)
  const [query, setQuery] = useState(defaultAddress)
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange
    onErrorRef.current = onError
  }, [onLocationChange, onError])

  function updateLocation(longitude, latitude, zoom = 15) {
    const map = mapRef.current
    const coordinates = [longitude, latitude]
    if (!map) {
      onLocationChangeRef.current(coordinates)
      return
    }

    if (!markerRef.current) {
      markerRef.current = L.marker([latitude, longitude], {
        icon: markerIconRef.current,
      }).addTo(map)
    } else {
      markerRef.current.setLatLng([latitude, longitude])
    }

    map.flyTo([latitude, longitude], zoom)
    onLocationChangeRef.current(coordinates)
  }

  useEffect(() => {
    const map = L.map(containerRef.current).setView(initialLocationRef.current, 13)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    markerIconRef.current = L.divIcon({
      className: 'community-map-marker',
      html: '<span></span>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    })
    mapRef.current = map
    mountedRef.current = true

    if (initialSelectedLocationRef.current) {
      markerRef.current = L.marker(
        [initialSelectedLocationRef.current[1], initialSelectedLocationRef.current[0]],
        { icon: markerIconRef.current },
      ).addTo(map)
    }

    map.on('click', (event) => {
      requestIdRef.current += 1
      setIsSearching(false)
      updateLocation(event.latlng.lng, event.latlng.lat, map.getZoom())
    })

    let active = true
    if (shouldGeocodeDefaultRef.current) {
      const defaultRequestId = requestIdRef.current
      geocodePlace(defaultAddress)
        .then((place) => {
          if (!active || defaultRequestId !== requestIdRef.current) return
          setQuery(place.name)
          updateLocation(place.longitude, place.latitude)
          onErrorRef.current('')
        })
        .catch((error) => {
          if (active) {
            onErrorRef.current(error.message || 'Không thể xác định địa chỉ mặc định.')
          }
        })
    }

    return () => {
      active = false
      mountedRef.current = false
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [defaultAddress])

  useEffect(() => {
    if (selectedLocation && markerRef.current) {
      markerRef.current.setLatLng([selectedLocation[1], selectedLocation[0]])
    }
  }, [selectedLocation])

  async function handleSearch(event) {
    event.preventDefault()
    const searchText = query.trim()
    if (!searchText) {
      onErrorRef.current('Hãy nhập địa điểm muốn tìm.')
      return
    }

    const requestId = ++requestIdRef.current
    setIsSearching(true)
    onErrorRef.current('')
    try {
      const place = await geocodePlace(searchText)
      if (requestId !== requestIdRef.current || !mountedRef.current) return
      setQuery(place.name)
      updateLocation(place.longitude, place.latitude)
    } catch (error) {
      if (requestId === requestIdRef.current && mountedRef.current) {
        onErrorRef.current(error.message || 'Không thể tìm kiếm địa điểm.')
      }
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setIsSearching(false)
      }
    }
  }

  return (
    <>
      <form className="map-search-form" onSubmit={handleSearch}>
        <label className="visually-hidden" htmlFor="map-place-search">Tìm địa điểm</label>
        <input
          id="map-place-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm tên địa điểm hoặc địa chỉ..."
        />
        <button type="submit" className="primary-button" disabled={isSearching}>
          {isSearching ? 'Đang tìm...' : 'Tìm trên bản đồ'}
        </button>
      </form>
      <div ref={containerRef} className="map-view" aria-label="Bản đồ OpenStreetMap chọn vị trí" />
    </>
  )
}

export default OpenStreetMapView
