package edu.utp.g1.cineplanetlima.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Fastfood
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.ComboItem
import edu.utp.g1.cineplanetlima.theme.CineplanetColors

/**
 * Commercial HD studio photography stage for Cineplanet Dulcería products (4:3 ratio)
 */
@Composable
fun ComboArtworkBox(
    item: ComboItem,
    modifier: Modifier = Modifier,
    height: Dp? = null,
    showBadge: Boolean = true,
    cornerRadius: Dp = 12.dp
) {
    val shape = RoundedCornerShape(cornerRadius)
    val sizingModifier = if (height != null) {
        modifier
            .fillMaxWidth()
            .height(height)
    } else {
        modifier
            .fillMaxWidth()
            .aspectRatio(4f / 3f)
    }

    Box(
        modifier = sizingModifier
            .clip(shape)
            .background(Color.White),
        contentAlignment = Alignment.Center
    ) {
        if (item.imageKey != null) {
            HDImage(
                resId = MockCatalog.drawableResFor(item.imageKey),
                contentDescription = item.name,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        } else {
            Icon(
                imageVector = Icons.Rounded.Fastfood,
                contentDescription = item.name,
                tint = CineplanetColors.Navy.copy(alpha = 0.35f),
                modifier = Modifier.size(36.dp)
            )
        }

        if (showBadge && !item.badge.isNullOrBlank()) {
            val badgeBg = if (item.badge.contains("prime", ignoreCase = true)) {
                CineplanetColors.GoldPrime
            } else {
                CineplanetColors.Crimson
            }
            Box(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(7.dp)
                    .clip(RoundedCornerShape(50))
                    .background(badgeBg)
                    .padding(horizontal = 8.dp, vertical = 3.dp)
            ) {
                Text(
                    text = item.badge.uppercase(),
                    color = Color.White,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = 0.3.sp
                )
            }
        }
    }
}

@Composable
fun CircularQuantityStepper(
    quantity: Int,
    onDecrement: () -> Unit,
    onIncrement: () -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .size(28.dp)
                .clip(CircleShape)
                .border(
                    1.5.dp,
                    if (quantity > 0) CineplanetColors.Navy else CineplanetColors.Divider,
                    CircleShape
                )
                .clickable(enabled = quantity > 0, onClick = onDecrement),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Rounded.Remove,
                contentDescription = "Quitar",
                tint = if (quantity > 0) CineplanetColors.Navy else CineplanetColors.TextMuted,
                modifier = Modifier.size(16.dp)
            )
        }

        Text(
            text = quantity.toString(),
            color = CineplanetColors.Navy,
            fontSize = 15.sp,
            fontWeight = FontWeight.ExtraBold
        )

        Box(
            modifier = Modifier
                .size(28.dp)
                .clip(CircleShape)
                .background(if (quantity > 0) CineplanetColors.Navy else Color.Transparent)
                .border(1.5.dp, CineplanetColors.Navy, CircleShape)
                .clickable(onClick = onIncrement),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Rounded.Add,
                contentDescription = "Agregar",
                tint = if (quantity > 0) Color.White else CineplanetColors.Navy,
                modifier = Modifier.size(16.dp)
            )
        }
    }
}
