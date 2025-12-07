import { useContext, useEffect, useRef, useState, type JSX, type MouseEvent } from 'react'
import { Canvas, useFrame, type ThreeEvent, useThree } from '@react-three/fiber'
import { Scene, type Mesh } from 'three'
import { OrbitControls, TransformControls, Grid } from '@react-three/drei'

import './ControlPanel.css'
import { GuiContext } from '../main'

export type Shape = {
  id: string
  type: 'cube' | 'sphere' | 'cone'
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
  radius: number
  dimensions: [number, number, number]
}

export function ControlPanel() {

  const [shapes, setShapes] = useState<Shape[]>([])
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null)

  const gui = useContext(GuiContext)

  useEffect(() => {
    const guiObject: Shape = {
      id: 'guiObject',
      type: 'cube',
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#ff0000',
      radius: 1,
      dimensions: [1, 1, 1],
    }
    
    console.log(gui, guiObject)
    type s = keyof Shape

    gui.add(guiObject.position, 0)
    gui.add(guiObject.position, 1)
    gui.add(guiObject.position, 2)
    gui.addColor(guiObject, 'color')

    
  }, [])

  const sceneRef = useRef<Scene>(null)

  function addShape(type: Shape['type']) {
    const newShape: Shape = {
      id: crypto.randomUUID(),
      type,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#ff0000',
      radius: 1,
      dimensions: [1, 1, 1],
    }
    setShapes([...shapes, newShape])
  }

  function removeShape(id: string) {
    if (selectedShapeId === id) {
      setSelectedShapeId(null)
    }
    setShapes(shapes.filter(shape => shape.id !== id))
  }

  function updateShape(id: string, updatedProperties: Partial<Shape>) {
    setShapes(shapes.map(shape => shape.id === id ? { ...shape, ...updatedProperties } : shape))
  }

  function handleShapeClick(id: string, event: ThreeEvent<globalThis.MouseEvent>) {
    event.stopPropagation()
    setSelectedShapeId(id)
  }

  const shapeComponents = shapes.map(shape => {
    switch (shape.type) {
      case 'cube':
        return <mesh name={shape.id} key={shape.id} onClick={(e) => handleShapeClick(shape.id, e)}>
          <boxGeometry args={shape.dimensions} />
          <meshStandardMaterial color={shape.color} />
        </mesh>
      case 'sphere':
        return <mesh name={shape.id} key={shape.id} onClick={(e) => handleShapeClick(shape.id, e)}>
          <sphereGeometry args={[shape.radius]} />
          <meshStandardMaterial color={shape.color} />
        </mesh>
      case 'cone':
        return <mesh name={shape.id} key={shape.id} onClick={(e) => handleShapeClick(shape.id, e)}>
          <coneGeometry args={[shape.radius, shape.dimensions[0]]} />
          <meshStandardMaterial color={shape.color} />
        </mesh>
      default:
        throw new Error(`Unknown shape type: ${shape.type}`)
    }
  })

  const shapeList = shapes.length > 0
    ? shapes.map(shape =>
      <div
        className='shape-list-entry'
        key={shape.id}
        onClick={(e) => {
          if (selectedShapeId === shape.id) {
            e.stopPropagation()
            setSelectedShapeId(null)
          } else {
            setSelectedShapeId(shape.id)
          }
        }}
        style={{ backgroundColor: shape.id === selectedShapeId ? '#ddd' : 'transparent' }}>
        <span>{shape.type}</span>
        <span>{shape.id}</span>
        <button onClick={(e) => { e.stopPropagation(), removeShape(shape.id) }}>X</button>
      </div>
    )
    : <div>No shapes added yet.</div>

  const shapeProperties = selectedShapeId != null
    ? <div>
      <h3>Shape Properties</h3>
      {shapes
        .filter(shape => shape.id === selectedShapeId)
        .map(shape => Object.keys(shape).map(key => (
          <div key={key}>
            <label>{key}</label>
            <label>{shape[key as keyof Shape].toString()}</label>
          </div>
        )))
      }
    </div>
    : <div>
      <h3>Shape Properties</h3>
      <p>No shape selected.</p>
    </div>

  return (
    <div className="control-panel">
      <Canvas onCreated={({ scene }) => {
        sceneRef.current = scene
      }}>
        <ambientLight intensity={Math.PI / 2} />
        <directionalLight position={[1, 1, 1]} intensity={2} />

        <OrbitControls makeDefault />
        <fog attach="fog" args={['white', 0, 20]} />
        <gridHelper args={[50, 50]} />

        {shapeComponents}

        {selectedShapeId != null &&
          <TransformControls
            object={sceneRef.current?.getObjectByName(selectedShapeId)}
            mode="translate"
            onObjectChange={() => updateShape(selectedShapeId, {
              position: sceneRef.current?.getObjectByName(selectedShapeId)?.position.toArray() as [number, number, number]
            })}
          />
        }
      </Canvas>
      <div className="shape-adder">
        <button onClick={() => addShape("cube")}>Add Cube</button>
        <button onClick={() => addShape("sphere")}>Add Sphere</button>
        <button onClick={() => addShape("cone")}>Add Cone</button>
      </div>
      <div className="shape-list">
        {shapeList}
      </div>
      <div className="shape-properties">
        {shapeProperties}
      </div>
    </div>
  )
}