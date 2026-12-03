package edu.utp.g1.cineplanetlima.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.theme.CineplanetColors

@Composable
fun SocioVisitsRing(
    visits: Int,
    progressFraction: Float,
    remainingForPlata: Int
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(CineplanetColors.White)
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Box(
            modifier = Modifier.size(106.dp),
            contentAlignment = Alignment.Center
        ) {
            Canvas(modifier = Modifier.size(100.dp)) {
                val stroke = 11.dp.toPx()
                val inset = stroke / 2f
                val arcSize = Size(size.width - stroke, size.height - stroke)
                drawArc(
                    color = Color(0xFFE2E8F0),
                    startAngle = 0f,
                    sweepAngle = 360f,
                    useCenter = false,
                    topLeft = Offset(inset, inset),
                    size = arcSize,
                    style = Stroke(width = stroke, cap = StrokeCap.Round)
                )
                drawArc(
                    color = CineplanetColors.Navy,
                    startAngle = -90f,
                    sweepAngle = (progressFraction.coerceIn(0.06f, 1f)) * 360f,
                    useCenter = false,
                    topLeft = Offset(inset, inset),
                    size = arcSize,
                    style = Stroke(width = stroke, cap = StrokeCap.Round)
                )
            }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text("2026", fontSize = 11.sp, color = CineplanetColors.TextMuted, fontWeight = FontWeight.Bold)
                Text(
                    text = "$visits",
                    fontSize = 26.sp,
                    fontWeight = FontWeight.Black,
                    color = CineplanetColors.Navy
                )
                Text("Visitas", fontSize = 11.sp, color = CineplanetColors.TextSecondary, fontWeight = FontWeight.SemiBold)
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "Mis Visitas",
                fontSize = 16.sp,
                fontWeight = FontWeight.ExtraBold,
                color = CineplanetColors.Navy
            )
            Text(
                text = "+$remainingForPlata visitas para nivel Plata",
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                color = CineplanetColors.Crimson
            )
            Text(
                text = "Acumulas visitas con cada compra confirmada en app Android, iOS o Web.",
                fontSize = 12.sp,
                color = CineplanetColors.TextSecondary
            )
        }
    }
}

@Composable
fun SocioDigitalCard(
    holderName: String,
    points: Int
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(142.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(
                Brush.linearGradient(
                    listOf(CineplanetColors.NavyDark, CineplanetColors.Navy, CineplanetColors.NavyRoyal)
                )
            )
    ) {
        // Decorative translucent arc in background (never overlaps text)
        Canvas(modifier = Modifier.matchParentSize()) {
            drawCircle(
                color = Color.White.copy(alpha = 0.08f),
                radius = size.height * 0.80f,
                center = Offset(size.width * 0.94f, size.height * 0.18f)
            )
            drawArc(
                color = CineplanetColors.CrimsonBright.copy(alpha = 0.90f),
                startAngle = 15f,
                sweepAngle = 145f,
                useCenter = false,
                topLeft = Offset(size.width * 0.75f, size.height * 0.56f),
                size = Size(size.width * 0.20f, size.height * 0.30f),
                style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round)
            )
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(18.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "cineplanet",
                        color = Color.White,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = (-0.5).sp
                    )
                    Text(
                        text = "socio · Clásico",
                        color = Color(0xFF93C5FD),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(50))
                        .background(Color.White.copy(alpha = 0.16f))
                        .padding(horizontal = 10.dp, vertical = 5.dp)
                ) {
                    Text(
                        text = "$points pts",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }

            Spacer(Modifier.height(18.dp))

            Column {
                Text(
                    text = holderName.uppercase(),
                    color = Color.White,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 0.7.sp
                )
                Text(
                    text = "SOCIO PERÚ · 2026",
                    color = Color.White.copy(alpha = 0.78f),
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 0.5.sp
                )
            }
        }
    }
}
