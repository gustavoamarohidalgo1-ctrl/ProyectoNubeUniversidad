package edu.utp.g1.cineplanetlima.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Accessible
import androidx.compose.material.icons.outlined.Weekend
import androidx.compose.material.icons.rounded.ZoomIn
import androidx.compose.material.icons.rounded.ZoomOut
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.model.CinemaFormat
import edu.utp.g1.cineplanetlima.theme.CineplanetColors

@Composable
fun InteractiveSeatMap(
    format: CinemaFormat,
    selectedSeats: List<String>,
    onToggleSeat: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val rows = listOf("A", "B", "C", "D", "E", "F", "G", "H")
    val occupied = remember {
        setOf("B4", "B5", "C5", "C6", "D4", "D5", "D6", "E7", "F3", "F4", "G5")
    }
    val wheelchairSeats = remember { setOf("H1", "H2") }
    var zoomScale by remember { mutableFloatStateOf(1f) }
    val isPrime = format == CinemaFormat.PRIME

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = CineplanetColors.White,
        shadowElevation = 2.dp
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Top bar: format indicator + floating zoom toggle (authentic Android 5.2.1 dynamic icons)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(50))
                        .background(CineplanetColors.Canvas)
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = "Butacas dinámicas · ${format.label}",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = CineplanetColors.Navy
                    )
                }

                Surface(
                    shape = CircleShape,
                    color = CineplanetColors.Canvas,
                    modifier = Modifier
                        .size(34.dp)
                        .clickable { zoomScale = if (zoomScale > 1.15f) 1f else 1.32f }
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = if (zoomScale > 1.15f) Icons.Rounded.ZoomOut else Icons.Rounded.ZoomIn,
                            contentDescription = "Zoom mapa",
                            tint = CineplanetColors.Navy,
                            modifier = Modifier.size(19.dp)
                        )
                    }
                }
            }

            Spacer(Modifier.height(10.dp))

            // Curved cinema screen arc
            Canvas(
                modifier = Modifier
                    .fillMaxWidth(0.84f)
                    .height(22.dp)
            ) {
                val arc = Path().apply {
                    moveTo(0f, size.height)
                    quadraticTo(size.width / 2f, -6f, size.width, size.height)
                }
                drawPath(
                    path = arc,
                    color = CineplanetColors.Navy,
                    style = Stroke(width = 7f, cap = StrokeCap.Round)
                )
            }
            Text(
                text = "PANTALLA",
                fontSize = 10.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 2.sp,
                color = CineplanetColors.TextMuted
            )

            Spacer(Modifier.height(14.dp))

            // Pinch-to-zoom seat grid
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .pointerInput(Unit) {
                        detectTransformGestures { _, _, zoom, _ ->
                            zoomScale = (zoomScale * zoom).coerceIn(1f, 1.5f)
                        }
                    }
                    .graphicsLayer(
                        scaleX = zoomScale,
                        scaleY = zoomScale
                    ),
                verticalArrangement = Arrangement.spacedBy(7.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                rows.forEach { rowLabel ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = rowLabel,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = CineplanetColors.TextMuted,
                            modifier = Modifier.width(14.dp)
                        )
                        (1..10).forEach { col ->
                            if (col == 6) {
                                Spacer(Modifier.width(10.dp)) // center aisle
                            }
                            val seatId = "$rowLabel$col"
                            val isOccupied = seatId in occupied
                            val isSelected = seatId in selectedSeats
                            val isWheelchair = seatId in wheelchairSeats

                            val bg = when {
                                isOccupied -> Color(0xFFCBD5E1)
                                isSelected -> CineplanetColors.Navy
                                isWheelchair -> Color(0xFFE0F2FE)
                                else -> Color.White
                            }
                            val borderColor = when {
                                isOccupied -> Color(0xFFCBD5E1)
                                isSelected -> CineplanetColors.Navy
                                isWheelchair -> Color(0xFF0284C7)
                                else -> CineplanetColors.Navy.copy(alpha = 0.55f)
                            }
                            val seatShape = if (isPrime) RoundedCornerShape(7.dp) else CircleShape

                            Box(
                                modifier = Modifier
                                    .size(if (isPrime) 26.dp else 24.dp)
                                    .clip(seatShape)
                                    .background(bg)
                                    .border(1.4.dp, borderColor, seatShape)
                                    .clickable(enabled = !isOccupied) { onToggleSeat(seatId) },
                                contentAlignment = Alignment.Center
                            ) {
                                when {
                                    isWheelchair -> Icon(
                                        imageVector = Icons.AutoMirrored.Outlined.Accessible,
                                        contentDescription = "Accesible $seatId",
                                        tint = if (isSelected) Color.White else Color(0xFF0369A1),
                                        modifier = Modifier.size(14.dp)
                                    )
                                    isPrime && !isSelected -> Icon(
                                        imageVector = Icons.Outlined.Weekend,
                                        contentDescription = "Prime $seatId",
                                        tint = if (isOccupied) Color.White else CineplanetColors.Navy,
                                        modifier = Modifier.size(13.dp)
                                    )
                                    isSelected -> Text(
                                        text = col.toString(),
                                        color = Color.White,
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.ExtraBold
                                    )
                                }
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.height(16.dp))

            // Legend row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                SeatLegendDot(Color.White, CineplanetColors.Navy, "Disponible")
                SeatLegendDot(CineplanetColors.Navy, CineplanetColors.Navy, "Seleccionada")
                SeatLegendDot(Color(0xFFCBD5E1), Color(0xFFCBD5E1), "Ocupada")
                SeatLegendDot(Color(0xFFE0F2FE), Color(0xFF0284C7), "Accesible")
            }
        }
    }
}

@Composable
private fun SeatLegendDot(fill: Color, border: Color, label: String) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
        Box(
            modifier = Modifier
                .size(12.dp)
                .clip(CircleShape)
                .background(fill)
                .border(1.3.dp, border, CircleShape)
        )
        Text(text = label, fontSize = 11.sp, color = CineplanetColors.TextSecondary)
    }
}
